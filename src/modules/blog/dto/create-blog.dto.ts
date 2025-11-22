import { IsNotEmpty, IsString, IsOptional, IsBoolean } from 'class-validator';

export class CreateBlogDto {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsNotEmpty()
  @IsString()
  content: string;

  @IsOptional()
  files?: string[];

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;
}
