import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { PrismaService } from '../prisma/prisma.service';
import { encrypt, decrypt } from '../../common/encryption.util';

@Injectable()
export class LinkedinService {
  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
  ) {}

  getAuthUrl(state: string): string {
    const clientId = this.config.get('LINKEDIN_CLIENT_ID');
    const redirectUri = this.config.get('LINKEDIN_REDIRECT_URI');
    const scope = 'openid profile email w_member_social';

    return `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${state}&scope=${encodeURIComponent(scope)}`;
  }

  async handleCallback(code: string, userId: string) {
    const clientId = this.config.get('LINKEDIN_CLIENT_ID');
    const clientSecret = this.config.get('LINKEDIN_CLIENT_SECRET');
    const redirectUri = this.config.get('LINKEDIN_REDIRECT_URI');

    try {
      const tokenResponse = await axios.post(
        'https://www.linkedin.com/oauth/v2/accessToken',
        null,
        {
          params: {
            grant_type: 'authorization_code',
            code,
            client_id: clientId,
            client_secret: clientSecret,
            redirect_uri: redirectUri,
          },
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        },
      );

      const { access_token, expires_in } = tokenResponse.data;
      const expiresAt = new Date(Date.now() + expires_in * 1000);

      const profileResponse = await axios.get('https://api.linkedin.com/v2/userinfo', {
        headers: {
          Authorization: `Bearer ${access_token}`,
        },
      });

      const profile = profileResponse.data;

      const existing = await this.prisma.linkedinAccount.findUnique({
        where: { userId },
      });

      if (existing) {
        await this.prisma.linkedinAccount.update({
          where: { userId },
          data: {
            accessToken: encrypt(access_token),
            expiresAt,
            linkedinProfileId: profile.sub,
            profileName: profile.name,
            profileUrl: `https://www.linkedin.com/in/${profile.sub}`,
          },
        });
      } else {
        await this.prisma.linkedinAccount.create({
          data: {
            userId,
            accessToken: encrypt(access_token),
            expiresAt,
            linkedinProfileId: profile.sub,
            profileName: profile.name,
            profileUrl: `https://www.linkedin.com/in/${profile.sub}`,
          },
        });
      }

      return { success: true };
    } catch (error) {
      throw new BadRequestException('Failed to connect LinkedIn account');
    }
  }

  async getConnectionStatus(userId: string) {
    const account = await this.prisma.linkedinAccount.findUnique({
      where: { userId },
      select: {
        linkedinProfileId: true,
        profileName: true,
        profileUrl: true,
        expiresAt: true,
        createdAt: true,
      },
    });

    if (!account) {
      return { connected: false };
    }

    const isExpired = new Date() > account.expiresAt;

    return {
      connected: !isExpired,
      profileName: account.profileName,
      profileUrl: account.profileUrl,
      expiresAt: account.expiresAt,
      needsReconnect: isExpired,
    };
  }

  async disconnect(userId: string) {
    await this.prisma.linkedinAccount.delete({
      where: { userId },
    });

    return { message: 'LinkedIn account disconnected' };
  }

  async publishPost(userId: string, text: string): Promise<string> {
    const account = await this.prisma.linkedinAccount.findUnique({
      where: { userId },
    });

    if (!account) {
      throw new UnauthorizedException('LinkedIn account not connected');
    }

    if (new Date() > account.expiresAt) {
      throw new UnauthorizedException('LinkedIn token expired, please reconnect');
    }

    const accessToken = decrypt(account.accessToken);

    try {
      const response = await axios.post(
        'https://api.linkedin.com/v2/ugcPosts',
        {
          author: `urn:li:person:${account.linkedinProfileId}`,
          lifecycleState: 'PUBLISHED',
          specificContent: {
            'com.linkedin.ugc.ShareContent': {
              shareCommentary: {
                text,
              },
              shareMediaCategory: 'NONE',
            },
          },
          visibility: {
            'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC',
          },
        },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'X-Restli-Protocol-Version': '2.0.0',
          },
        },
      );

      const postId = response.data.id;
      return postId;
    } catch (error) {
      if (error.response?.status === 401) {
        throw new UnauthorizedException('LinkedIn token expired, please reconnect');
      }
      throw new BadRequestException('Failed to publish post to LinkedIn');
    }
  }
}
