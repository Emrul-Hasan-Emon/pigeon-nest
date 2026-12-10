import { Column, Entity, Index, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from '../base.entity';

// One pigeon breed (Homer, Fantail, ...). Admins keep the list; sellers pick from it.
// Same shape as a category: a breed can sit under a parent breed (a family or group).
@Entity()
export class Breed extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ unique: true })
  slug: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ nullable: true })
  imageUrl: string;

  @Column({ nullable: true })
  imagePath: string;

  @Index()
  @Column({ type: 'int', nullable: true })
  parentId: number | null;

  @ManyToOne(() => Breed, (breed) => breed.children, { onDelete: 'SET NULL' })
  @JoinColumn()
  parent: Breed;

  @OneToMany(() => Breed, (breed) => breed.parent)
  children: Breed[];

  @Column({ default: 0 })
  sortOrder: number;

  @Column({ default: true })
  isActive: boolean;
}
