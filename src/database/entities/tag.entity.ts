import { Entity, Column, PrimaryColumn, BeforeInsert, CreateDateColumn, ManyToMany } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Blog } from './blog.entity';

@Entity('tags')
export class Tag {
  @PrimaryColumn('uuid')
  id: string;

  @BeforeInsert()
  setId() {
    if (!this.id) this.id = uuidv4();
  }

  @Column({ unique: true })
  name: string;

  @ManyToMany(() => Blog, (blog) => blog.tags)
  blogs: Blog[];

  @CreateDateColumn()
  createdAt: Date;
}
