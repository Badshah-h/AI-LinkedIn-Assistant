import { Injectable, BadRequestException } from '@nestjs/common';
import axios from 'axios';
import { AiProvidersService } from '../settings/ai-providers.service';
import { SettingsService } from '../settings/settings.service';

interface RiskFlag {
  type: string;
  severity: 'low' | 'medium' | 'high';
  message: string;
}

@Injectable()
export class AiService {
  constructor(
    private aiProvidersService: AiProvidersService,
    private settingsService: SettingsService,
  ) { }

  async generatePost(userId: string, prompt: string) {
    const provider = await this.aiProvidersService.getActive(userId);
    if (!provider) {
      throw new BadRequestException('No active AI provider configured');
    }

    const settings = await this.settingsService.getSettings(userId);

    const systemPrompt = `You are a professional LinkedIn content creator. Generate a LinkedIn post based on the user's request.

Guidelines:
- Tone: ${settings.defaultTone}
- Language: ${settings.defaultLanguage}
- Keep it professional and engaging
- Use appropriate formatting (line breaks, emojis if suitable)
- Aim for 150-300 words
- Make it authentic and valuable

Generate ONLY the post content, no additional commentary.`;

    try {
      let draftText: string;

      if (provider.name.toLowerCase().includes('openai')) {
        const response = await axios.post(
          'https://api.openai.com/v1/chat/completions',
          {
            model: provider.model,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: prompt },
            ],
            temperature: 0.7,
            max_tokens: 500,
          },
          {
            headers: {
              Authorization: `Bearer ${provider.apiKey}`,
              'Content-Type': 'application/json',
            },
          },
        );

        draftText = response.data.choices[0].message.content.trim();
      } else if (provider.name.toLowerCase().includes('gemini')) {
        const response = await axios.post(
          `https://generativelanguage.googleapis.com/v1beta/models/${provider.model}:generateContent?key=${provider.apiKey}`,
          {
            contents: [
              {
                parts: [
                  { text: `${systemPrompt}\n\nUser request: ${prompt}` },
                ],
              },
            ],
          },
          {
            headers: {
              'Content-Type': 'application/json',
            },
          },
        );

        draftText = response.data.candidates[0].content.parts[0].text.trim();
      } else if (provider.name.toLowerCase().includes('anthropic')) {
        const response = await axios.post(
          'https://api.anthropic.com/v1/messages',
          {
            model: provider.model,
            max_tokens: 500,
            system: systemPrompt,
            messages: [
              { role: 'user', content: prompt },
            ],
          },
          {
            headers: {
              'x-api-key': provider.apiKey,
              'Content-Type': 'application/json',
              'anthropic-version': '2023-06-01',
            },
          },
        );

        draftText = response.data.content[0].text.trim();
      } else {
        throw new BadRequestException('Unsupported AI provider');
      }

      const evaluation = await this.evaluateContent(draftText, provider);

      return {
        draftText,
        qualityScore: evaluation.qualityScore,
        riskFlags: evaluation.riskFlags,
        needsHumanReview: evaluation.needsHumanReview,
      };
    } catch (error) {
      if (error.response?.status === 401) {
        throw new BadRequestException('Invalid AI provider API key');
      }
      throw new BadRequestException('Failed to generate post content');
    }
  }

  private async evaluateContent(
    content: string,
    provider: any,
  ): Promise<{
    qualityScore: number;
    riskFlags: RiskFlag[];
    needsHumanReview: boolean;
  }> {
    const riskFlags: RiskFlag[] = [];
    let qualityScore = 100;

    if (content.length < 50) {
      riskFlags.push({
        type: 'too_short',
        severity: 'medium',
        message: 'Content is very short',
      });
      qualityScore -= 20;
    }

    if (content.length > 3000) {
      riskFlags.push({
        type: 'too_long',
        severity: 'high',
        message: 'Content exceeds LinkedIn character limit',
      });
      qualityScore -= 30;
    }

    const urlPattern = /(https?:\/\/[^\s]+)/g;
    const urls = content.match(urlPattern);
    if (urls && urls.length > 3) {
      riskFlags.push({
        type: 'too_many_links',
        severity: 'medium',
        message: 'Contains multiple URLs',
      });
      qualityScore -= 15;
    }

    const sensitiveWords = ['confidential', 'secret', 'internal', 'private', 'password'];
    const lowerContent = content.toLowerCase();
    const foundSensitive = sensitiveWords.filter(word => lowerContent.includes(word));
    if (foundSensitive.length > 0) {
      riskFlags.push({
        type: 'sensitive_content',
        severity: 'high',
        message: `Contains potentially sensitive words: ${foundSensitive.join(', ')}`,
      });
      qualityScore -= 40;
    }

    const capsRatio = (content.match(/[A-Z]/g) || []).length / content.length;
    if (capsRatio > 0.3) {
      riskFlags.push({
        type: 'excessive_caps',
        severity: 'low',
        message: 'Excessive use of capital letters',
      });
      qualityScore -= 10;
    }

    qualityScore = Math.max(0, Math.min(100, qualityScore));

    const needsHumanReview = qualityScore < 70 || riskFlags.some(f => f.severity === 'high');

    return {
      qualityScore,
      riskFlags,
      needsHumanReview,
    };
  }
}
