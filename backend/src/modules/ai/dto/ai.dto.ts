import { IsString, MinLength, MaxLength } from 'class-validator';

export class GeneratePostDto {
  @IsString()
  @MinLength(5)
  @MaxLength(1000)
  prompt: string;
}
