import { IsOptional, IsString, IsBoolean } from 'class-validator';

export class UpdateBlogDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  files?: string[];

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;
}
