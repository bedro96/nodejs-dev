import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  Res,
  Render,
  BadRequestException,
} from '@nestjs/common';
import { BlogService } from './blog.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../../common/guards/optional-jwt-auth.guard';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

@Controller('blog')
export class BlogController {
  constructor(private blogService: BlogService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Req() req) {
    // Handle multipart uploads (files) if present
    const uploadDir = process.env.UPLOAD_DIR || './uploads';
    const publicPrefix = '/uploads';
    const fs = require('fs');
    const path = require('path');
    const { v4: uuidv4 } = require('uuid');
    const { validate } = require('class-validator');
    // We'll build the DTO manually so multipart fields are present before validation
    let dtoObj: any = {};

    // Ensure uploadDir exists
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

    if (req.isMultipart && req.isMultipart()) {
      const parts = req.parts();
      const fileUrls: string[] = [];
      // Work on a mutable DTO copy so we can attach fields from multipart
      const dto: any = {};
      for await (const part of parts) {
        // file part
        if (part.file) {
          const original = part.filename || 'file';
          const filename = `${Date.now()}-${uuidv4()}-${original}`.replace(
            /[^a-zA-Z0-9.\-_%]/g,
            '_',
          );
          const outPath = path.join(uploadDir, filename);
          const writeStream = fs.createWriteStream(outPath);
          part.file.pipe(writeStream);
          // Wait for finish
          await new Promise((resolve, reject) => {
            writeStream.on('finish', resolve);
            writeStream.on('error', reject);
          });
          fileUrls.push(`${publicPrefix}/${filename}`);
          continue;
        }

        // field part (non-file) - try multiple property names and fall back to toBuffer()
        const fieldName =
          part.fieldname ?? part.field ?? part.name ?? part.fieldName ?? part.fieldKey;
        if (fieldName) {
          try {
            if (typeof part.value === 'string') {
              dto[fieldName] = part.value;
            } else if (part.toBuffer) {
              const buf = await part.toBuffer();
              dto[fieldName] = buf.toString('utf8');
            } else if ((part as any).buffer) {
              dto[fieldName] = (part as any).buffer.toString('utf8');
            } else if (part.value !== undefined) {
              dto[fieldName] = String(part.value);
            } else {
              // last resort: try reading stream into buffer
              const chunks: Buffer[] = [];
              for await (const chunk of part) {
                chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
              }
              dto[fieldName] = Buffer.concat(chunks).toString('utf8');
            }
          } catch (err) {
            // ignore conversion errors but don't let them crash request
            dto[fieldName] = undefined;
          }
        }
      }

      if (fileUrls.length) dto.files = fileUrls;

      // Normalize fields to strings to ensure class-validator sees correct types
      if (dto.title !== undefined && dto.title !== null) dto.title = String(dto.title).trim();
      if (dto.content !== undefined && dto.content !== null)
        dto.content = String(dto.content).trim();

      dtoObj = dto;
    } else {
      // Non-multipart requests: use req.body
      dtoObj = req.body || {};
      if (dtoObj.title !== undefined && dtoObj.title !== null)
        dtoObj.title = String(dtoObj.title).trim();
      if (dtoObj.content !== undefined && dtoObj.content !== null)
        dtoObj.content = String(dtoObj.content).trim();
    }
    // coerce/normalize
    if (typeof dtoObj.title !== 'string') dtoObj.title = String(dtoObj.title ?? '');
    if (typeof dtoObj.content !== 'string') dtoObj.content = String(dtoObj.content ?? '');
    // Parse tags from comma-separated string or JSON array
    if (dtoObj.tags !== undefined && dtoObj.tags !== null) {
      if (typeof dtoObj.tags === 'string') {
        try {
          dtoObj.tags = JSON.parse(dtoObj.tags);
        } catch {
          dtoObj.tags = dtoObj.tags
            .split(',')
            .map((t: string) => t.trim())
            .filter((t: string) => t.length > 0);
        }
      }
    }
    // coerce isPublished from many possible representations to boolean
    const rawPublished = dtoObj.isPublished ?? dtoObj.published ?? dtoObj.is_published ?? null;
    const coerceBoolean = (val: any): boolean => {
      if (val === undefined || val === null) return false;
      if (typeof val === 'boolean') return val;
      if (typeof val === 'number') return val !== 0;
      if (typeof val === 'string') {
        const s = val.trim().toLowerCase();
        if (s === 'true' || s === '1' || s === 'yes' || s === 'on') return true;
        if (s === 'false' || s === '0' || s === 'no' || s === 'off') return false;
        // JSON boolean serialized as string
        try {
          const parsedJson = JSON.parse(s);
          if (typeof parsedJson === 'boolean') return parsedJson;
          if (typeof parsedJson === 'number') return parsedJson !== 0;
        } catch (e) {
          // ignore
        }
      }
      return false;
    };
    dtoObj.isPublished = coerceBoolean(rawPublished);
    // Validate dtoObj using class-validator
    const dtoInstance = Object.assign(new CreateBlogDto(), dtoObj);
    const errors = await validate(dtoInstance, { skipMissingProperties: false });
    if (errors && errors.length) {
      const formatted = errors.reduce(
        (acc, err) => {
          const constraints = err.constraints ? Object.values(err.constraints) : [];
          acc[err.property] = constraints.join(', ');
          return acc;
        },
        {} as Record<string, string>,
      );
      const firstMessage = Object.values(formatted)[0] || 'Validation failed';
      // Debug logging to help diagnose unexpected types from form submission
      try {
        console.log('[DEBUG] Blog create validation failed. dtoObj:', {
          title: dtoObj?.title,
          titleType: typeof dtoObj?.title,
          content: dtoObj?.content?.slice ? dtoObj.content.slice(0, 200) : dtoObj?.content,
          contentType: typeof dtoObj?.content,
        });
      } catch (logErr) {
        console.log('[DEBUG] Could not stringify dtoObj for logging', logErr);
      }
      throw new BadRequestException({ message: firstMessage, errors: formatted });
    }

    return this.blogService.create(req.user.sub, dtoInstance as CreateBlogDto);
  }

  // Temporary debug endpoint to inspect incoming request shape/types
  @Post('debug-echo')
  async debugEcho(@Req() req) {
    try {
      if (req.isMultipart && req.isMultipart()) {
        const parts = req.parts();
        const fields: Record<string, any> = {};
        const files: any[] = [];
        for await (const part of parts) {
          if (part.file) {
            files.push({
              filename: part.filename,
              field: part.fieldname ?? part.field ?? part.name,
            });
            // drain stream
            part.file.resume();
            continue;
          }
          const name = part.fieldname ?? part.field ?? part.name ?? 'unknown';
          let value: any = undefined;
          if (typeof part.value === 'string') value = part.value;
          else if (part.toBuffer) {
            const buf = await part.toBuffer();
            value = buf.toString('utf8');
          } else if ((part as any).buffer) {
            value = (part as any).buffer.toString('utf8');
          } else {
            const chunks: Buffer[] = [];
            for await (const chunk of part) {
              chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
            }
            value = Buffer.concat(chunks).toString('utf8');
          }
          fields[name] = { value, type: typeof value };
        }
        return { multipart: true, fields, files };
      }

      // Non-multipart JSON/form-url-encoded
      const body = req.body || {};
      return {
        multipart: false,
        body,
        types: {
          title: typeof body.title,
          content: typeof body.content,
          isPublished: typeof body.isPublished,
        },
      };
    } catch (err) {
      return { error: String(err) };
    }
  }

  @Get()
  async findAll(@Query('page') page: string = '1', @Query('limit') limit: string = '10') {
    return this.blogService.findAll(+page, +limit);
  }

  @Get('my-blogs')
  @UseGuards(OptionalJwtAuthGuard)
  async myBlogs(@Req() req, @Res() reply) {
    // If user is authenticated, show their blogs; otherwise show empty list with CTA
    const user = req.user;
    const blogs = user ? await this.blogService.findByUser(user.sub) : [];
    const data = {
      title: 'My Blogs',
      user,
      blogs,
      currentPage: 1,
      totalPages: 1,
    };
    // Use the underlying view engine to force HTML render regardless of Accept header
    return reply.view('blog-list', data);
  }

  @Get('list')
  @UseGuards(OptionalJwtAuthGuard)
  @Render('blog-list')
  async blogListPage(@Req() req, @Query('page') page: string = '1') {
    const { blogs, total } = await this.blogService.findAll(+page, 10);
    return {
      title: 'Blog Posts',
      user: req.user,
      blogs,
      currentPage: +page,
      totalPages: Math.ceil(total / 10),
    };
  }

  @Get('create-page')
  @UseGuards(JwtAuthGuard)
  @Render('blog-create')
  createPage(@Req() req) {
    return {
      title: 'Create Blog Post',
      user: req.user,
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.blogService.findOne(id);
  }

  @Get(':id/view')
  @UseGuards(OptionalJwtAuthGuard)
  @Render('blog-detail')
  async viewBlog(@Param('id') id: string, @Req() req) {
    const blog = await this.blogService.findOne(id);
    const comments = await this.blogService.getComments(id);
    return {
      title: blog.title,
      user: req.user,
      blog,
      comments,
    };
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async update(@Param('id') id: string, @Req() req, @Body() updateBlogDto: UpdateBlogDto) {
    return this.blogService.update(id, req.user.sub, updateBlogDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async delete(@Param('id') id: string, @Req() req) {
    await this.blogService.delete(id, req.user.sub);
    return { message: 'Blog post deleted successfully' };
  }

  // Tag-related endpoints
  @Get('tag/:tagName')
  @UseGuards(OptionalJwtAuthGuard)
  @Render('blog-list')
  async blogsByTag(
    @Param('tagName') tagName: string,
    @Query('page') page: string = '1',
    @Req() req,
  ) {
    const { blogs, total } = await this.blogService.findByTag(tagName, +page, 10);
    return {
      title: `Blogs tagged with #${tagName}`,
      user: req.user,
      blogs,
      currentPage: +page,
      totalPages: Math.ceil(total / 10),
      currentTag: tagName,
    };
  }

  @Get('tags/search')
  @UseGuards(OptionalJwtAuthGuard)
  @Render('blog-list')
  async searchByTags(@Query('q') query: string, @Query('page') page: string = '1', @Req() req) {
    const { blogs, total } = await this.blogService.searchByTags(query || '', +page, 10);
    return {
      title: `Search results for "${query}"`,
      user: req.user,
      blogs,
      currentPage: +page,
      totalPages: Math.ceil(total / 10),
      searchQuery: query,
    };
  }

  @Get('tags/trending')
  async getTrendingTags() {
    return this.blogService.getTrendingTags(10);
  }

  // Edit page
  @Get(':id/edit-page')
  @UseGuards(JwtAuthGuard)
  @Render('blog-edit')
  async editPage(@Param('id') id: string, @Req() req) {
    const blog = await this.blogService.findOne(id);
    if (blog.authorId !== req.user.sub) {
      throw new BadRequestException('You can only edit your own blog posts');
    }
    return {
      title: 'Edit Blog Post',
      user: req.user,
      blog,
    };
  }

  // Comment endpoints
  @Get(':blogId/comments')
  async getComments(@Param('blogId') blogId: string) {
    return this.blogService.getComments(blogId);
  }

  @Post(':blogId/comments')
  @UseGuards(JwtAuthGuard)
  async createComment(
    @Param('blogId') blogId: string,
    @Req() req,
    @Body() createCommentDto: CreateCommentDto,
  ) {
    return this.blogService.createComment(blogId, req.user.sub, createCommentDto);
  }

  @Put('comments/:commentId')
  @UseGuards(JwtAuthGuard)
  async updateComment(
    @Param('commentId') commentId: string,
    @Req() req,
    @Body() updateCommentDto: UpdateCommentDto,
  ) {
    return this.blogService.updateComment(commentId, req.user.sub, updateCommentDto);
  }

  @Delete('comments/:commentId')
  @UseGuards(JwtAuthGuard)
  async deleteComment(@Param('commentId') commentId: string, @Req() req) {
    await this.blogService.deleteComment(commentId, req.user.sub);
    return { message: 'Comment deleted successfully' };
  }
}
