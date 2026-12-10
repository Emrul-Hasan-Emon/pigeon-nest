import { FilesInterceptor } from '@nestjs/platform-express';
import { MAX_ATTACHMENTS } from '../../shared/services/attachment-file.service';
import { FileSizeLimits } from '../../shared/validation/file-validation.constant';

/** Up to MAX_ATTACHMENTS files in the multipart field `files`, each within the document size limit. */
export const ATTACHMENTS = FilesInterceptor('files', MAX_ATTACHMENTS, {
  limits: { fileSize: FileSizeLimits.document, files: MAX_ATTACHMENTS },
});
