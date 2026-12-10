import { FilesInterceptor } from '@nestjs/platform-express';
import { MAX_ATTACHMENTS } from '../../shared/services/attachment-file.service';
import { FileSizeLimits } from '../../shared/validation/file-validation.constant';

/** The `files` field of an order, payment, update or refund request: up to MAX_ATTACHMENTS files, each within the document size limit. */
export const ATTACHMENTS = FilesInterceptor('files', MAX_ATTACHMENTS, {
  limits: { fileSize: FileSizeLimits.document, files: MAX_ATTACHMENTS },
});
