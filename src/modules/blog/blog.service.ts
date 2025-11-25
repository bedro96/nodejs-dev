import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Blog } from '../../database/entities/blog.entity';
import { Tag } from '../../database/entities/tag.entity';
import { Comment } from '../../database/entities/comment.entity';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

@Injectable()
export class BlogService {
  constructor(
    @InjectRepository(Blog)
    private blogRepository: Repository<Blog>,
    @InjectRepository(Tag)
    private tagRepository: Repository<Tag>,
    @InjectRepository(Comment)
    private commentRepository: Repository<Comment>,
  ) {}

  private async getOrCreateTags(tagNames: string[]): Promise<Tag[]> {
    if (!tagNames || tagNames.length === 0) return [];

    const normalizedNames = tagNames
      .map((name) => name.toLowerCase().trim())
      .filter((name) => name.length > 0);
    const uniqueNames = [...new Set(normalizedNames)];

    const existingTags = await this.tagRepository.find({
      where: { name: In(uniqueNames) },
    });

    const existingNames = existingTags.map((t) => t.name);
    const newTagNames = uniqueNames.filter((name) => !existingNames.includes(name));

    const newTags = newTagNames.map((name) => this.tagRepository.create({ name }));
    if (newTags.length > 0) {
      await this.tagRepository.save(newTags);
    }

    return [...existingTags, ...newTags];
  }

  async create(userId: string, createBlogDto: CreateBlogDto): Promise<Blog> {
    const { tags: tagNames, ...blogData } = createBlogDto;
    const tags = await this.getOrCreateTags(tagNames || []);

    const blog = this.blogRepository.create({
      ...blogData,
      authorId: userId,
      tags,
    });
    return await this.blogRepository.save(blog);
  }

  async findAll(page: number = 1, limit: number = 10): Promise<{ blogs: Blog[]; total: number }> {
    const [blogs, total] = await this.blogRepository.findAndCount({
      where: { isPublished: true },
      relations: ['author', 'tags'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { blogs, total };
  }

  async findByUser(userId: string): Promise<Blog[]> {
    return await this.blogRepository.find({
      where: { authorId: userId },
      relations: ['tags'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Blog> {
    const blog = await this.blogRepository.findOne({
      where: { id },
      relations: ['author', 'tags'],
    });

    if (!blog) {
      throw new NotFoundException('Blog post not found');
    }

    return blog;
  }

  async findByTag(
    tagName: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{ blogs: Blog[]; total: number }> {
    const tag = await this.tagRepository.findOne({
      where: { name: tagName.toLowerCase().trim() },
    });

    if (!tag) {
      return { blogs: [], total: 0 };
    }

    const [blogs, total] = await this.blogRepository
      .createQueryBuilder('blog')
      .innerJoin('blog.tags', 'tag', 'tag.id = :tagId', { tagId: tag.id })
      .leftJoinAndSelect('blog.author', 'author')
      .leftJoinAndSelect('blog.tags', 'allTags')
      .where('blog.isPublished = :isPublished', { isPublished: true })
      .orderBy('blog.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { blogs, total };
  }

  async searchByTags(
    query: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{ blogs: Blog[]; total: number }> {
    const searchTerm = query.toLowerCase().trim();

    const [blogs, total] = await this.blogRepository
      .createQueryBuilder('blog')
      .innerJoin('blog.tags', 'tag')
      .leftJoinAndSelect('blog.author', 'author')
      .leftJoinAndSelect('blog.tags', 'allTags')
      .where('blog.isPublished = :isPublished', { isPublished: true })
      .andWhere('LOWER(tag.name) LIKE :searchTerm', { searchTerm: `%${searchTerm}%` })
      .orderBy('blog.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { blogs, total };
  }

  async getTrendingTags(limit: number = 10): Promise<{ name: string; count: number }[]> {
    const result = await this.tagRepository
      .createQueryBuilder('tag')
      .leftJoin('tag.blogs', 'blog')
      .select('tag.name', 'name')
      .addSelect('COUNT(blog.id)', 'count')
      .where('blog.isPublished = :isPublished', { isPublished: true })
      .groupBy('tag.id')
      .orderBy('count', 'DESC')
      .limit(limit)
      .getRawMany();

    return result.map((r) => ({ name: r.name, count: parseInt(r.count, 10) }));
  }

  async update(id: string, userId: string, updateBlogDto: UpdateBlogDto): Promise<Blog> {
    const blog = await this.findOne(id);

    if (blog.authorId !== userId) {
      throw new ForbiddenException('You can only update your own blog posts');
    }

    const { tags: tagNames, ...blogData } = updateBlogDto;

    if (tagNames !== undefined) {
      blog.tags = await this.getOrCreateTags(tagNames);
    }

    Object.assign(blog, blogData);
    return await this.blogRepository.save(blog);
  }

  async delete(id: string, userId: string): Promise<void> {
    const blog = await this.findOne(id);

    if (blog.authorId !== userId) {
      throw new ForbiddenException('You can only delete your own blog posts');
    }

    await this.blogRepository.remove(blog);
  }

  async getRecentBlogs(limit: number = 5): Promise<Blog[]> {
    return await this.blogRepository.find({
      where: { isPublished: true },
      relations: ['author', 'tags'],
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  // Comment methods
  async getComments(blogId: string): Promise<Comment[]> {
    return await this.commentRepository.find({
      where: { blogId, parentId: null as unknown as string },
      relations: ['author', 'replies', 'replies.author'],
      order: { createdAt: 'DESC' },
    });
  }

  async createComment(
    blogId: string,
    userId: string,
    createCommentDto: CreateCommentDto,
  ): Promise<Comment> {
    // Verify blog exists
    await this.findOne(blogId);

    const comment = this.commentRepository.create({
      ...createCommentDto,
      blogId,
      authorId: userId,
    });

    return await this.commentRepository.save(comment);
  }

  async updateComment(
    commentId: string,
    userId: string,
    updateCommentDto: UpdateCommentDto,
  ): Promise<Comment> {
    const comment = await this.commentRepository.findOne({
      where: { id: commentId },
      relations: ['author'],
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.authorId !== userId) {
      throw new ForbiddenException('You can only update your own comments');
    }

    Object.assign(comment, updateCommentDto);
    return await this.commentRepository.save(comment);
  }

  async deleteComment(commentId: string, userId: string): Promise<void> {
    const comment = await this.commentRepository.findOne({
      where: { id: commentId },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.authorId !== userId) {
      throw new ForbiddenException('You can only delete your own comments');
    }

    await this.commentRepository.remove(comment);
  }
}
