import { Controller, Get } from '@nestjs/common';
import {
  AllowedExtensions,
  FileSizeLimits,
  FileSizeOverrides,
} from '../../shared/validation/file-validation.constant';

@Controller({ path: 'api/config/upload-limits', version: '1' })
export class UploadLimitsController {
  @Get()
  get() {
    return {
      limits: FileSizeLimits,
      overrides: FileSizeOverrides,
      allowed: AllowedExtensions,
    };
  }
}
