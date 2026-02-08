import { IsString, MinLength, MaxLength } from 'class-validator';

export class UpdatePostTextDto {
  @IsString()
  @MinLength(1)
  @MaxLength(3000)
  finalText: string;
}
