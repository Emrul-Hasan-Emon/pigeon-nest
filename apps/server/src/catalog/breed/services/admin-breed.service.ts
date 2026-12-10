import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ILike, Not } from 'typeorm';
import { DatabaseService } from '../../../database/database.service';
import { FileUploadService } from '../../../file-management/file-upload.service';
import { StorageFolders } from '../../../file-management/storage-folders.constant';
import { assertFileAllowed } from '../../../shared/validation/file-validation.constant';
import { Breed } from '../../../database/entities/breed/breed.entity';
import { CreateBreedDto } from '../dtos/create-breed.dto';
import { UpdateBreedDto } from '../dtos/update-breed.dto';
import { ListBreedQueryDto } from '../dtos/list-breed-query.dto';
import { BreedTreeQueryDto } from '../dtos/breed-tree-query.dto';
import { likeContains } from '../../../shared/utils/like.util';
import { PickQueryDto, pickPage } from '../../shared/pick-query.dto';
import { slugify } from '../../../shared/utils/slugify.util';
import { CursorPagination } from '../../../shared/decorators/cursor-pagination-params.decorator';
import { getCursorPaginateData } from '../../../shared/utils/cursor-paginate.util';

const IMAGE_FOLDER = StorageFolders.BREED_IMAGE;

export interface BreedTreeNode extends Breed {
  children: BreedTreeNode[];
}

@Injectable()
export class AdminBreedService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly fileUploadService: FileUploadService,
  ) {}

  async list(query: ListBreedQueryDto, pagination: CursorPagination) {
    const qb = this.databaseService.breed
      .createQueryBuilder('breed')
      .orderBy('breed.id', 'DESC')
      .take(pagination.limit);

    if (query.search) {
      qb.andWhere('breed.name ILIKE :search', { search: `%${query.search}%` });
    }
    if (query.isActive !== undefined) {
      qb.andWhere('breed.isActive = :isActive', { isActive: query.isActive });
    }
    if (pagination.cursor > 0) {
      qb.andWhere('breed.id < :cursor', { cursor: pagination.cursor });
    }

    const results = await qb.getMany();
    return getCursorPaginateData(results, pagination.limit);
  }

  /** Active breeds for a picker: by sort order then name, filtered by the search text, one page at a time. */
  async options(query: PickQueryDto) {
    const qb = this.databaseService.breed
      .createQueryBuilder('breed')
      .select(['breed.id', 'breed.name', 'breed.slug'])
      .where('breed.isActive = true')
      .orderBy('breed.sortOrder', 'ASC')
      .addOrderBy('breed.name', 'ASC');
    if (query.search?.trim()) qb.andWhere('breed.name ILIKE :search', { search: likeContains(query.search.trim()) });
    return pickPage(await qb.getMany(), query);
  }

  async create(dto: CreateBreedDto, image?: Express.Multer.File) {
    await this.assertNameIsUnique(dto.name);

    if (dto.parentId !== undefined) {
      await this.findParentOrThrow(dto.parentId);
    }

    const breed = this.databaseService.breed.create({
      name: dto.name,
      slug: slugify(dto.name),
      description: dto.description,
      sortOrder: dto.sortOrder ?? 0,
      isActive: dto.isActive ?? true,
      parentId: dto.parentId ?? null,
    });

    if (image) {
      assertFileAllowed(image, ['image']);
      const fileInfo = await this.fileUploadService.uploadFile(
        image,
        IMAGE_FOLDER,
      );
      breed.imagePath = fileInfo.filePath;
      breed.imageUrl = fileInfo.fileUrl;
    }

    return this.databaseService.breed.save(breed);
  }

  async update(
    id: number,
    dto: UpdateBreedDto,
    image?: Express.Multer.File,
  ) {
    const breed = await this.findOrThrow(id);

    const renamed = dto.name !== undefined && dto.name !== breed.name;
    if (renamed) {
      await this.assertNameIsUnique(dto.name!, id);
      breed.name = dto.name!;
      breed.slug = slugify(dto.name!);
    }

    if (dto.parentId !== undefined) {
      if (dto.parentId === null) {
        breed.parentId = null;
      } else {
        await this.findParentOrThrow(dto.parentId, id);
        breed.parentId = dto.parentId;
      }
    }

    if (dto.description !== undefined) {
      breed.description = dto.description;
    }
    if (dto.sortOrder !== undefined) {
      breed.sortOrder = dto.sortOrder;
    }
    if (dto.isActive !== undefined) {
      breed.isActive = dto.isActive;
    }

    if (image) {
      assertFileAllowed(image, ['image']);
      if (breed.imagePath) {
        await this.fileUploadService.removeFile(breed.imagePath);
      }
      const fileInfo = await this.fileUploadService.uploadFile(
        image,
        IMAGE_FOLDER,
      );
      breed.imagePath = fileInfo.filePath;
      breed.imageUrl = fileInfo.fileUrl;
    }

    const saved = await this.databaseService.breed.save(breed);
    // Products keep the breed name as a snapshot, so a rename has to reach them.
    if (renamed) await this.databaseService.sellerProduct.update({ breedId: id }, { breed: saved.name });
    return saved;
  }

  async remove(id: number) {
    const breed = await this.findOrThrow(id);

    const childCount = await this.databaseService.breed.count({
      where: { parentId: id },
    });
    if (childCount > 0) {
      throw new ConflictException(
        'Breed has sub-breeds and cannot be deleted',
      );
    }

    const productCount = await this.databaseService.sellerProduct.count({
      where: { breedId: id },
    });
    if (productCount > 0) {
      throw new ConflictException(
        'Breed is still referenced by products and cannot be deleted',
      );
    }

    await this.databaseService.breed.delete(id);

    if (breed.imagePath) {
      await this.fileUploadService.removeFile(breed.imagePath);
    }
  }

  async tree(query: BreedTreeQueryDto) {
    const all = await this.databaseService.breed.find({
      order: { sortOrder: 'ASC', name: 'ASC' },
    });

    const byId = new Map<number, BreedTreeNode>(
      all.map((breed) => [breed.id, { ...breed, children: [] }]),
    );
    const childrenOf = new Map<number, BreedTreeNode[]>();
    const roots: BreedTreeNode[] = [];

    for (const node of byId.values()) {
      if (node.parentId !== null && byId.has(node.parentId)) {
        const siblings = childrenOf.get(node.parentId) ?? [];
        siblings.push(node);
        childrenOf.set(node.parentId, siblings);
      } else {
        roots.push(node);
      }
    }
    for (const node of byId.values()) {
      node.children = childrenOf.get(node.id) ?? [];
    }

    if (!query.breedName) {
      return roots;
    }

    const needle = query.breedName.toLowerCase();
    const keep = new Set<number>();

    const keepDescendants = (node: BreedTreeNode) => {
      keep.add(node.id);
      for (const child of node.children) {
        keepDescendants(child);
      }
    };
    const keepAncestors = (node: BreedTreeNode) => {
      let cursor: number | null = node.parentId;
      while (cursor !== null) {
        keep.add(cursor);
        const parent = byId.get(cursor);
        if (!parent) {
          break;
        }
        cursor = parent.parentId;
      }
    };

    for (const node of byId.values()) {
      if (node.name.toLowerCase().includes(needle)) {
        keep.add(node.id);
        keepAncestors(node);
        keepDescendants(node);
      }
    }

    const prune = (nodes: BreedTreeNode[]): BreedTreeNode[] =>
      nodes
        .filter((node) => keep.has(node.id))
        .map((node) => ({ ...node, children: prune(node.children) }));

    return prune(roots);
  }

  private async findOrThrow(id: number): Promise<Breed> {
    const breed = await this.databaseService.breed.findOne({
      where: { id },
    });
    if (!breed) {
      throw new NotFoundException('Breed not found');
    }
    return breed;
  }

  private async findParentOrThrow(
    parentId: number,
    selfId?: number,
  ): Promise<Breed> {
    if (parentId === selfId) {
      throw new BadRequestException(
        'A breed cannot be its own parent',
      );
    }

    const parent = await this.databaseService.breed.findOne({
      where: { id: parentId },
    });
    if (!parent) {
      throw new BadRequestException('Parent breed not found');
    }

    if (selfId !== undefined) {
      let cursor: number | null = parent.parentId;
      while (cursor !== null) {
        if (cursor === selfId) {
          throw new BadRequestException(
            'This parent change would create a circular breed hierarchy',
          );
        }
        const ancestor: Breed | null =
          await this.databaseService.breed.findOne({
            where: { id: cursor },
          });
        cursor = ancestor ? ancestor.parentId : null;
      }
    }

    return parent;
  }

  private async assertNameIsUnique(name: string, excludeId?: number) {
    const existing = await this.databaseService.breed.findOne({
      where: {
        name: ILike(name),
        ...(excludeId ? { id: Not(excludeId) } : {}),
      },
    });
    if (existing) {
      throw new BadRequestException(
        'A breed with this name already exists',
      );
    }
  }
}
