import { Controller, Get, Delete, Query, UseGuards, Req, Res } from '@nestjs/common';
import { Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { LinkedinService } from './linkedin.service';

@Controller('linkedin')
export class LinkedinController {
  constructor(private linkedinService: LinkedinService) {}

  @Get('auth-url')
  @UseGuards(JwtAuthGuard)
  getAuthUrl(@Req() req: any) {
    const state = `${req.user.id}-${Date.now()}`;
    const url = this.linkedinService.getAuthUrl(state);
    return { url, state };
  }

  @Get('callback')
  async handleCallback(
    @Query('code') code: string,
    @Query('state') state: string,
    @Res() res: Response,
  ) {
    const userId = state.split('-')[0];
    
    try {
      await this.linkedinService.handleCallback(code, userId);
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      res.redirect(`${frontendUrl}/app/settings?tab=linkedin&status=success`);
    } catch (error) {
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      res.redirect(`${frontendUrl}/app/settings?tab=linkedin&status=error`);
    }
  }

  @Get('status')
  @UseGuards(JwtAuthGuard)
  async getStatus(@Req() req: any) {
    return this.linkedinService.getConnectionStatus(req.user.id);
  }

  @Delete('disconnect')
  @UseGuards(JwtAuthGuard)
  async disconnect(@Req() req: any) {
    return this.linkedinService.disconnect(req.user.id);
  }
}
