import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AiProvidersService } from './ai-providers.service';
import { CreateAiProviderDto, UpdateAiProviderDto } from './dto/ai-provider.dto';

@Controller('ai-providers')
@UseGuards(JwtAuthGuard)
export class AiProvidersController {
  constructor(private aiProvidersService: AiProvidersService) {}

  @Get()
  async getAll(@Req() req: any) {
    return this.aiProvidersService.getAll(req.user.id);
  }

  @Post()
  async create(@Req() req: any, @Body() dto: CreateAiProviderDto) {
    return this.aiProvidersService.create(req.user.id, dto);
  }

  @Put(':id')
  async update(@Req() req: any, @Param('id') id: string, @Body() dto: UpdateAiProviderDto) {
    return this.aiProvidersService.update(req.user.id, id, dto);
  }

  @Delete(':id')
  async delete(@Req() req: any, @Param('id') id: string) {
    return this.aiProvidersService.delete(req.user.id, id);
  }
}
