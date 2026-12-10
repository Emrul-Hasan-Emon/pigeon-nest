import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  CursorPagination,
  CursorPaginationParams,
} from '../../shared/decorators/cursor-pagination-params.decorator';
import { ParseIdPipe } from '../../shared/pipes/parse-id.pipe';
import { gatewayTypeRules } from '../utils/payment-gateway.util';
import {
  CreatePaymentGatewayDto,
  ListPaymentGatewayQueryDto,
  UpdatePaymentGatewayDto,
} from '../dtos/payment-gateway.dtos';
import { AdminPaymentGatewayService } from '../services/admin-payment-gateway.service';
import { AdminAuthGuard } from '../../auth/guards/admin-auth.guard';
import { FileSizeOverrides } from '../../shared/validation/file-validation.constant';

const ICON = FileInterceptor('icon', { limits: { fileSize: FileSizeOverrides.paymentGatewayIcon, files: 1 } });

@UseGuards(AdminAuthGuard)
@Controller({ path: 'api/admin/payment-gateways', version: '1' })
export class AdminPaymentGatewayController {
  constructor(private readonly service: AdminPaymentGatewayService) {}

  @Get()
  list(
    @Query() query: ListPaymentGatewayQueryDto,
    @CursorPaginationParams() pagination: CursorPagination,
  ) {
    return this.service.list(query, pagination);
  }

  // Per-type rules (which account fields, whether instructions are needed, what the customer submits).
  @Get('types')
  types() {
    return gatewayTypeRules();
  }

  @Get(':id')
  details(@Param('id', ParseIdPipe) id: number) {
    return this.service.details(id);
  }

  @Post()
  @UseInterceptors(ICON)
  create(@Body() dto: CreatePaymentGatewayDto, @UploadedFile() icon?: Express.Multer.File) {
    return this.service.create(dto, icon);
  }

  @Patch(':id')
  @UseInterceptors(ICON)
  update(
    @Param('id', ParseIdPipe) id: number,
    @Body() dto: UpdatePaymentGatewayDto,
    @UploadedFile() icon?: Express.Multer.File,
  ) {
    return this.service.update(id, dto, icon);
  }

  // Delete is switched off for now. Remove these comment marks to bring it back.
  // @Delete(':id')
  // @HttpCode(HttpStatus.NO_CONTENT)
  // remove(@Param('id', ParseIdPipe) id: number) {
  //   return this.service.remove(id);
  // }
}
