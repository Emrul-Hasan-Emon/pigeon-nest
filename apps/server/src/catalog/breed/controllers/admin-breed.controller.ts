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
import { AdminBreedService } from '../services/admin-breed.service';
import { CreateBreedDto } from '../dtos/create-breed.dto';
import { UpdateBreedDto } from '../dtos/update-breed.dto';
import { ListBreedQueryDto } from '../dtos/list-breed-query.dto';
import { BreedTreeQueryDto } from '../dtos/breed-tree-query.dto';
import { PickQueryDto } from '../../shared/pick-query.dto';
import { AdminAuthGuard } from '../../../auth/guards/admin-auth.guard';
import { FileSizeLimits } from '../../../shared/validation/file-validation.constant';

const IMAGE_FILE = FileInterceptor('image', { limits: { fileSize: FileSizeLimits.image } });

@UseGuards(AdminAuthGuard)
@Controller({ path: 'api/admin/breeds', version: '1' })
export class AdminBreedController {
  constructor(private readonly adminBreedService: AdminBreedService) {}

  @Get()
  list(
    @Query() query: ListBreedQueryDto,
    @CursorPaginationParams() pagination: CursorPagination,
  ) {
    return this.adminBreedService.list(query, pagination);
  }

  @Get('options')
  options(@Query() query: PickQueryDto) {
    return this.adminBreedService.options(query);
  }

  @Get('tree')
  tree(@Query() query: BreedTreeQueryDto) {
    return this.adminBreedService.tree(query);
  }

  // No retrieve by design — the list row already carries every field.
  @Get(':id')
  retrieve(): never {
    throw new MethodNotAllowedException(
      'Retrieving a single breed is not supported; use the list endpoint',
    );
  }

  @Post()
  @UseInterceptors(IMAGE_FILE)
  create(
    @Body() dto: CreateBreedDto,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    return this.adminBreedService.create(dto, image);
  }

  @Patch(':id')
  @UseInterceptors(IMAGE_FILE)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBreedDto,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    return this.adminBreedService.update(id, dto, image);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.adminBreedService.remove(id);
  }
}
