import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { DataSource, DataSourceOptions } from 'typeorm';
import { User } from '../database/entities/user.entity';
import { Blog } from '../database/entities/blog.entity';
import { EmailVerification } from '../database/entities/email-verification.entity';
import { Tag } from '../database/entities/tag.entity';
import { Comment } from '../database/entities/comment.entity';
import { News } from '../database/entities/news.entity';

export const typeOrmConfig = (configService: ConfigService): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: configService.get('DB_HOST'),
  port: +configService.get('DB_PORT'),
  username: configService.get('DB_USERNAME'),
  password: configService.get('DB_PASSWORD'),
  database: configService.get('DB_DATABASE'),
  entities: [User, Blog, EmailVerification, Tag, Comment, News],
  synchronize: configService.get('NODE_ENV') === 'development',
  logging: configService.get('NODE_ENV') === 'development',
  // Use SSL when connecting to managed Azure Database for PostgreSQL
  ssl:
    configService.get('DB_SSL') === 'true' ||
    (configService.get('DB_HOST') || '').includes('.postgres.database.azure.com')
      ? { rejectUnauthorized: false }
      : false,
  extra:
    configService.get('DB_SSL') === 'true' ||
    (configService.get('DB_HOST') || '').includes('.postgres.database.azure.com')
      ? { ssl: { rejectUnauthorized: false } }
      : {},
});

const isProduction = process.env.NODE_ENV === 'production';
const dbHost = process.env.DB_HOST || 'kunhopostgresql.postgres.database.azure.com';
const useSsl = process.env.DB_SSL === 'true' || dbHost.includes('.postgres.database.azure.com');

const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  host: dbHost,
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'flask_app_connector',
  password: process.env.DB_PASSWORD || 'Rhrmagml1!',
  database: process.env.DB_DATABASE || 'nestjs_prdb',
  entities: [User, Blog, EmailVerification, Tag, Comment, News],
  migrations: isProduction ? ['dist/database/migrations/*.js'] : ['src/database/migrations/*.ts'],
  synchronize: false,
  ssl: useSsl ? { rejectUnauthorized: false } : false,
  extra: useSsl ? { ssl: { rejectUnauthorized: false } } : {},
};

export default new DataSource(dataSourceOptions);
