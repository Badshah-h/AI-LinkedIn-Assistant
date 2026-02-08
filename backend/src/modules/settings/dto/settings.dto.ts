import { IsBoolean, IsInt, IsString, IsOptional, Min } from 'class-validator';

export class UpdateSettingsDto {
  @IsOptional()
  @IsBoolean()
  autoPostEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  hybridEnabled?: boolean;

  @IsOptional()
  @IsInt()
  @Min(1)
  minHoursBetweenPosts?: number;

  @IsOptional()
  @IsString()
  defaultTone?: string;

  @IsOptional()
  @IsString()
  defaultLanguage?: string;
}
