import { IsNotEmpty, IsString, IsOptional, IsBoolean } from 'class-validator';

export class CreateBlogDto {
  @IsNotEmpty({ message: 'title should not be empty' })
  @IsString({ message: 'title must be a string' })
  title: string;

  @IsNotEmpty({ message: 'content should not be empty' })
  @IsString({ message: 'content must be a string' })
  content: string;

  @IsOptional()
  files?: string[];

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;
}
