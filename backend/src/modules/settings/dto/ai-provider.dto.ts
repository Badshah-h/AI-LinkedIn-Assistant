import { IsString, IsBoolean, IsOptional, MinLength } from 'class-validator';

export class CreateAiProviderDto {
  @IsString()
  @MinLength(1)
  name: string;

  @IsString()
  @MinLength(10)
  apiKey: string;

  @IsString()
  @MinLength(1)
  model: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateAiProviderDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  name?: string;

  @IsOptional()
  @IsString()
  @MinLength(10)
  apiKey?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  model?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
