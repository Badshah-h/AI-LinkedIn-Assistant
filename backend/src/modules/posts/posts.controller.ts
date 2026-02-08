import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PostsService } from './posts.service';
import { UpdatePostTextDto } from './dto/posts.dto';

@Controller('posts')
@UseGuards(JwtAuthGuard)
export class PostsController {
  constructor(private postsService: PostsService) {}

  @Get()
  async findAll(@Req() req: any, @Query('status') status?: string) {
    return this.postsService.findAll(req.user.id, { status });
  }

  @Get(':id')
  async findOne(@Req() req: any, @Param('id') id: string) {
    return this.postsService.findOne(req.user.id, id);
  }

  @Put(':id/text')
  async updateText(@Req() req: any, @Param('id') id: string, @Body() dto: UpdatePostTextDto) {
    return this.postsService.updateText(req.user.id, id, dto.finalText);
  }

  @Post(':id/approve')
  async approve(@Req() req: any, @Param('id') id: string) {
    return this.postsService.approve(req.user.id, id);
  }

  @Post(':id/reject')
  async reject(@Req() req: any, @Param('id') id: string) {
    return this.postsService.reject(req.user.id, id);
  }

  @Delete(':id')
  async delete(@Req() req: any, @Param('id') id: string) {
    return this.postsService.delete(req.user.id, id);
  }
}
