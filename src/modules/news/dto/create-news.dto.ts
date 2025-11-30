import { IsNotEmpty, IsString, IsOptional, IsBoolean } from 'class-validator';

export class CreateNewsDto {
  @IsNotEmpty({ message: 'title should not be empty' })
  @IsString({ message: 'title must be a string' })
  title: string;

  @IsNotEmpty({ message: 'content should not be empty' })
  @IsString({ message: 'content must be a string' })
  content: string;

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;
}
