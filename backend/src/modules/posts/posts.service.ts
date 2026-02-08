import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PostStatus, PostRoute } from '@prisma/client';
import { LinkedinService } from '../linkedin/linkedin.service';

interface CreatePostData {
  userId: string;
  rawPrompt: string;
  draftText: string;
  route: 'AUTO' | 'HUMAN';
  status: 'draft' | 'pending_review';
  needsHumanReview: boolean;
  qualityScore: number;
  riskFlags: any;
}

@Injectable()
export class PostsService {
  constructor(
    private prisma: PrismaService,
    private linkedinService: LinkedinService,
  ) {}

  async create(data: CreatePostData) {
    return this.prisma.post.create({
      data: {
        userId: data.userId,
        rawPrompt: data.rawPrompt,
        draftText: data.draftText,
        route: data.route as PostRoute,
        status: data.status as PostStatus,
        needsHumanReview: data.needsHumanReview,
        qualityScore: data.qualityScore,
        riskFlags: data.riskFlags,
      },
    });
  }

  async findAll(userId: string, filters?: { status?: string }) {
    const where: any = { userId };

    if (filters?.status) {
      where.status = filters.status;
    }

    return this.prisma.post.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(userId: string, id: string) {
    const post = await this.prisma.post.findFirst({
      where: { id, userId },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    return post;
  }

  async updateText(userId: string, id: string, finalText: string) {
    const post = await this.findOne(userId, id);

    return this.prisma.post.update({
      where: { id },
      data: { finalText },
    });
  }

  async approve(userId: string, id: string) {
    const post = await this.findOne(userId, id);

    if (post.status === 'posted') {
      throw new ForbiddenException('Post already published');
    }

    const textToPublish = post.finalText || post.draftText;

    try {
      const linkedinPostId = await this.linkedinService.publishPost(userId, textToPublish);

      return this.prisma.post.update({
        where: { id },
        data: {
          status: 'posted',
          linkedinPostId,
          postedAt: new Date(),
        },
      });
    } catch (error) {
      await this.prisma.post.update({
        where: { id },
        data: { status: 'failed' },
      });

      throw error;
    }
  }

  async reject(userId: string, id: string) {
    const post = await this.findOne(userId, id);

    return this.prisma.post.update({
      where: { id },
      data: { status: 'rejected' },
    });
  }

  async delete(userId: string, id: string) {
    const post = await this.findOne(userId, id);

    await this.prisma.post.delete({
      where: { id },
    });

    return { message: 'Post deleted' };
  }
}
