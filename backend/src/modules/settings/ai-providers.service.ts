import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { encrypt, decrypt } from '../../common/encryption.util';
import { CreateAiProviderDto, UpdateAiProviderDto } from './dto/ai-provider.dto';

@Injectable()
export class AiProvidersService {
  constructor(private prisma: PrismaService) {}

  async getAll(userId: string) {
    const providers = await this.prisma.aiProvider.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return providers.map(p => ({
      ...p,
      apiKey: '***',
    }));
  }

  async getActive(userId: string) {
    const provider = await this.prisma.aiProvider.findFirst({
      where: { userId, isActive: true },
    });

    if (!provider) {
      return null;
    }

    return {
      ...provider,
      apiKey: decrypt(provider.apiKey),
    };
  }

  async create(userId: string, dto: CreateAiProviderDto) {
    if (dto.isActive) {
      await this.prisma.aiProvider.updateMany({
        where: { userId },
        data: { isActive: false },
      });
    }

    const provider = await this.prisma.aiProvider.create({
      data: {
        userId,
        name: dto.name,
        apiKey: encrypt(dto.apiKey),
        model: dto.model,
        isActive: dto.isActive ?? false,
      },
    });

    return {
      ...provider,
      apiKey: '***',
    };
  }

  async update(userId: string, id: string, dto: UpdateAiProviderDto) {
    const provider = await this.prisma.aiProvider.findFirst({
      where: { id, userId },
    });

    if (!provider) {
      throw new NotFoundException('Provider not found');
    }

    if (dto.isActive) {
      await this.prisma.aiProvider.updateMany({
        where: { userId, id: { not: id } },
        data: { isActive: false },
      });
    }

    const updateData: any = {};
    if (dto.name) updateData.name = dto.name;
    if (dto.model) updateData.model = dto.model;
    if (dto.apiKey) updateData.apiKey = encrypt(dto.apiKey);
    if (dto.isActive !== undefined) updateData.isActive = dto.isActive;

    const updated = await this.prisma.aiProvider.update({
      where: { id },
      data: updateData,
    });

    return {
      ...updated,
      apiKey: '***',
    };
  }

  async delete(userId: string, id: string) {
    const provider = await this.prisma.aiProvider.findFirst({
      where: { id, userId },
    });

    if (!provider) {
      throw new NotFoundException('Provider not found');
    }

    await this.prisma.aiProvider.delete({
      where: { id },
    });

    return { message: 'Provider deleted' };
  }
}
