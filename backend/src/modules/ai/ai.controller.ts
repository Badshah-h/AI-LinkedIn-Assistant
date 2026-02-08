import { Controller, Post, Body, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AiService } from './ai.service';
import { PostsService } from '../posts/posts.service';
import { SettingsService } from '../settings/settings.service';
import { GeneratePostDto } from './dto/ai.dto';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(
    private aiService: AiService,
    private postsService: PostsService,
    private settingsService: SettingsService,
  ) {}

  @Post('generate-post')
  async generatePost(@Req() req: any, @Body() dto: GeneratePostDto) {
    const result = await this.aiService.generatePost(req.user.id, dto.prompt);
    const settings = await this.settingsService.getSettings(req.user.id);

    let route: 'AUTO' | 'HUMAN' = 'HUMAN';
    let status: 'draft' | 'pending_review' = 'pending_review';

    if (!settings.autoPostEnabled) {
      route = 'HUMAN';
      status = 'pending_review';
    } else if (settings.hybridEnabled && result.needsHumanReview) {
      route = 'HUMAN';
      status = 'pending_review';
    } else {
      route = 'AUTO';
      status = 'draft';
    }

    const post = await this.postsService.create({
      userId: req.user.id,
      rawPrompt: dto.prompt,
      draftText: result.draftText,
      route,
      status,
      needsHumanReview: result.needsHumanReview,
      qualityScore: result.qualityScore,
      riskFlags: result.riskFlags,
    });

    return {
      postId: post.id,
      draftText: result.draftText,
      route,
      needsHumanReview: result.needsHumanReview,
      riskFlags: result.riskFlags,
      qualityScore: result.qualityScore,
    };
  }
}
