import { Module } from '@nestjs/common';
import { SettingsController } from './settings.controller';
import { SettingsService } from './settings.service';
import { AiProvidersController } from './ai-providers.controller';
import { AiProvidersService } from './ai-providers.service';

@Module({
  controllers: [SettingsController, AiProvidersController],
  providers: [SettingsService, AiProvidersService],
  exports: [SettingsService, AiProvidersService],
})
export class SettingsModule {}
