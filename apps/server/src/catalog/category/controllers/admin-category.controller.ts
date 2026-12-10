import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  MethodNotAllowedException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  CursorPaginationParams,
  CursorPagination,
} from '../../../shared/decorators/cursor-pagination-params.decorator';
import { AdminCategoryService } from '../services/admin-category.service';
import { CreateCategoryDto } from '../dtos/create-category.dto';
import { UpdateCategoryDto } from '../dtos/update-category.dto';
import { ListCategoryQueryDto } from '../dtos/list-category-query.dto';
import { CategoryParentChainQueryDto } from '../dtos/category-parent-chain-query.dto';
import { CategoryTreeQueryDto } from '../dtos/category-tree-query.dto';
import { PickQueryDto } from '../../shared/pick-query.dto';
import { AdminAuthGuard } from '../../../auth/guards/admin-auth.guard';
import { FileSizeLimits } from '../../../shared/validation/file-validation.constant';

const IMAGE_FILE = FileInterceptor('image', { limits: { fileSize: FileSizeLimits.image } });

@UseGuards(AdminAuthGuard)
@Controller({ path: 'api/admin/categories', version: '1' })
export class AdminCategoryController {
  constructor(private readonly adminCategoryService: AdminCategoryService) {}

  @Get()
  list(
    @Query() query: ListCategoryQueryDto,
    @CursorPaginationParams() pagination: CursorPagination,
  ) {
    return this.adminCategoryService.list(query, pagination);
  }

  @Get('options')
  options(@Query() query: PickQueryDto) {
    return this.adminCategoryService.options(query);
  }

  @Get('parent-chain')
  parentChain(@Query() query: CategoryParentChainQueryDto) {
    return this.adminCategoryService.parentChain(query.categoryIds);
  }

  @Get('tree')
  tree(@Query() query: CategoryTreeQueryDto) {
    return this.adminCategoryService.tree(query);
  }

  // No retrieve by design — the list row already carries every field.
  @Get(':id')
  retrieve(): never {
    throw new MethodNotAllowedException(
      'Retrieving a single category is not supported; use the list endpoint',
    );
  }

  @Post()
  @UseInterceptors(IMAGE_FILE)
  create(
    @Body() dto: CreateCategoryDto,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    return this.adminCategoryService.create(dto, image);
  }

  @Patch(':id')
  @UseInterceptors(IMAGE_FILE)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCategoryDto,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    return this.adminCategoryService.update(id, dto, image);
  }

  // Delete is switched off for now. Remove these comment marks to bring it back.
  // @Delete(':id')
  // @HttpCode(HttpStatus.NO_CONTENT)
  // remove(@Param('id', ParseIntPipe) id: number) {
  //   return this.adminCategoryService.remove(id);
  // }
}
