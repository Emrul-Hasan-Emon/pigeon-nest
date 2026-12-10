import { BadRequestException, PayloadTooLargeException } from '@nestjs/common';

/**
 * Single place for every file a client can upload: what kinds exist, how big one may be,
 * and which extensions/mime types/magic bytes count as that kind. Change a number or a
 * format list here and it applies everywhere in the app — no other file defines a limit
 * or an allowed format on its own.
 */
export type FileKind = 'image' | 'video' | 'document';

const MB = 1024 * 1024;

/** Default max size per kind. */
export const FileSizeLimits: Record<FileKind, number> = {
  image: 5 * MB,
  video: 50 * MB,
  document: 10 * MB,
};

/**
 * A handful of fields need a different cap than the kind's default (e.g. a small icon).
 * The number still lives only here — callers just name which override they want.
 */
export const FileSizeOverrides = {
  paymentGatewayIcon: 2 * MB,
} as const;

const IMAGE_EXTENSIONS = new Set([
  'jpg',
  'jpeg',
  'png',
  'webp',
  'gif',
  'avif',
  'heic',
  'heif',
]);
const VIDEO_EXTENSIONS = new Set(['mp4', 'webm', 'mov']);

// Documents a seller, admin or customer may attach, with the MIME types a browser sends
// for them. Anything else (scripts, archives, executables) is refused.
const DOCUMENT_MIME_TYPES: Record<string, string[]> = {
  pdf: ['application/pdf'],
  doc: ['application/msword'],
  docx: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  xls: ['application/vnd.ms-excel'],
  xlsx: ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
  txt: ['text/plain'],
  csv: ['text/csv', 'application/csv', 'text/plain'],
};

/** Extensions accepted per kind — exposed so clients can mirror the same restriction. */
export const AllowedExtensions: Record<FileKind, string[]> = {
  image: [...IMAGE_EXTENSIONS],
  video: [...VIDEO_EXTENSIONS],
  document: Object.keys(DOCUMENT_MIME_TYPES),
};

function extensionOf(fileName: string): string {
  return fileName.split('.').pop()?.toLowerCase() ?? '';
}

function matchesImage(file: Express.Multer.File): boolean {
  return (
    file.mimetype.startsWith('image/') &&
    IMAGE_EXTENSIONS.has(extensionOf(file.originalname))
  );
}

function matchesVideo(file: Express.Multer.File): boolean {
  return (
    file.mimetype.startsWith('video/') &&
    VIDEO_EXTENSIONS.has(extensionOf(file.originalname))
  );
}

function matchesDocument(file: Express.Multer.File): boolean {
  const mimes = DOCUMENT_MIME_TYPES[extensionOf(file.originalname)];
  return !!mimes && mimes.includes(file.mimetype);
}

// Magic-byte check so a renamed script/text file cannot pass as media or a document.
function startsWith(buffer: Buffer, ...bytes: number[]): boolean {
  return bytes.every((byte, index) => buffer[index] === byte);
}

function imageSignatureMatches(buffer: Buffer): boolean {
  const ascii = (start: number, end: number) => buffer.subarray(start, end).toString('latin1');
  return (
    startsWith(buffer, 0xff, 0xd8, 0xff) ||
    startsWith(buffer, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a) ||
    ['GIF87a', 'GIF89a'].includes(ascii(0, 6)) ||
    (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') ||
    (ascii(4, 8) === 'ftyp' &&
      ['avif', 'avis', 'heic', 'heix', 'hevc', 'hevx', 'heim', 'heis', 'mif1', 'msf1'].includes(
        ascii(8, 12),
      ))
  );
}

function videoSignatureMatches(buffer: Buffer): boolean {
  const ascii = (start: number, end: number) => buffer.subarray(start, end).toString('latin1');
  return (
    startsWith(buffer, 0x1a, 0x45, 0xdf, 0xa3) ||
    ['ftyp', 'moov', 'mdat', 'free', 'wide', 'skip'].includes(ascii(4, 8))
  );
}

function documentSignatureMatches(ext: string, buffer: Buffer): boolean {
  switch (ext) {
    case 'pdf':
      return buffer.subarray(0, 5).toString('latin1') === '%PDF-';
    case 'doc':
    case 'xls':
      return startsWith(buffer, 0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1);
    case 'docx':
    case 'xlsx':
      return startsWith(buffer, 0x50, 0x4b, 0x03, 0x04);
    default: // txt, csv: text only, so no NUL bytes near the start
      return !buffer.subarray(0, 1024).includes(0);
  }
}

function describeKinds(kinds: FileKind[]): string {
  const names: Record<FileKind, string> = {
    image: `an image (${[...IMAGE_EXTENSIONS].join(', ')})`,
    video: `a video (${[...VIDEO_EXTENSIONS].join(', ')})`,
    document: `a document (${Object.keys(DOCUMENT_MIME_TYPES).join(', ')})`,
  };
  return kinds.map((kind) => names[kind]).join(' or ');
}

/**
 * The one check every file coming from a client must go through: throws 400 unless the
 * file is non-empty and matches one of `kinds` by extension, MIME type and leading bytes,
 * and throws 413 unless it is within that kind's size limit (or `maxBytes`, when given).
 * Returns which kind the file matched.
 */
export function assertFileAllowed(
  file: Express.Multer.File,
  kinds: FileKind[],
  opts?: { maxBytes?: number },
): FileKind {
  if (!file.size) {
    throw new BadRequestException(`File "${file.originalname}" is empty`);
  }

  const matched: FileKind | undefined = kinds.find((kind) =>
    kind === 'image' ? matchesImage(file) : kind === 'video' ? matchesVideo(file) : matchesDocument(file),
  );
  if (!matched) {
    throw new BadRequestException(`File "${file.originalname}" must be ${describeKinds(kinds)}`);
  }

  const maxBytes = opts?.maxBytes ?? FileSizeLimits[matched];
  if (file.size > maxBytes) {
    throw new PayloadTooLargeException(
      `File "${file.originalname}" must be ${Math.round(maxBytes / MB)}MB or smaller`,
    );
  }

  if (file.buffer) {
    const signatureOk =
      matched === 'image'
        ? imageSignatureMatches(file.buffer)
        : matched === 'video'
          ? videoSignatureMatches(file.buffer)
          : documentSignatureMatches(extensionOf(file.originalname), file.buffer);
    if (!signatureOk) {
      throw new BadRequestException(`File "${file.originalname}" content does not match its type`);
    }
  }

  return matched;
}
