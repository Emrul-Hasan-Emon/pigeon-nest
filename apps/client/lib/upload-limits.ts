import { useEffect, useState } from 'react';
import { publicHttp } from './api/http';
import { ENDPOINTS } from './endpoints';

export type FileKind = 'image' | 'video' | 'document';

export interface UploadLimits {
  limits: Record<FileKind, number>;
  overrides: Record<string, number>;
  allowed: Record<FileKind, string[]>;
}

// Matches the server's own defaults (file-validation.constant.ts) so the UI has a sane
// number to show before the first fetch resolves, or if it fails.
const FALLBACK: UploadLimits = {
  limits: { image: 5 * 1024 * 1024, video: 50 * 1024 * 1024, document: 10 * 1024 * 1024 },
  overrides: {},
  allowed: { image: [], video: [], document: [] },
};

let cached: UploadLimits | null = null;
let pending: Promise<UploadLimits> | null = null;

function fetchUploadLimits(): Promise<UploadLimits> {
  if (cached) return Promise.resolve(cached);
  if (!pending) {
    pending = publicHttp
      .get<UploadLimits>(ENDPOINTS.config.uploadLimits)
      .then((data) => {
        cached = data;
        return data;
      })
      .catch(() => FALLBACK)
      .finally(() => {
        pending = null;
      });
  }
  return pending;
}

/** The server's current upload size limits — fetched once per page load and reused. */
export function useUploadLimits(): UploadLimits {
  const [limits, setLimits] = useState<UploadLimits>(cached ?? FALLBACK);

  useEffect(() => {
    let active = true;
    fetchUploadLimits().then((data) => {
      if (active) setLimits(data);
    });
    return () => {
      active = false;
    };
  }, []);

  return limits;
}

export function formatMb(bytes: number): string {
  return `${Math.round(bytes / (1024 * 1024))} MB`;
}

/** 1 decimal place — for an actual file's size, which is rarely a round number. */
export function formatFileSize(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** The one message every oversize-file rejection should show: what you picked, and the limit. */
export function oversizeMessage(fileName: string, actualBytes: number, maxBytes: number): string {
  return `"${fileName}" is ${formatFileSize(actualBytes)} — the limit here is ${formatMb(maxBytes)}.`;
}
