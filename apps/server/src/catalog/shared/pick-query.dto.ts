import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

/** A search box with a short list and a "Load more": the text to look for, where to continue from, and how many. */
export class PickQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;

  /** Where the last page stopped (the `nextCursor` it returned). Leave out for the first page. */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  cursor?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number;
}

export const PICK_DEFAULT_LIMIT = 10;

export interface PickPage<T> {
  results: T[];
  /** Send this back as `cursor` for the next page; null when there is no more. */
  nextCursor: number | null;
}

/** Cuts one page out of an already ordered list. */
export function pickPage<T>(all: T[], query: PickQueryDto): PickPage<T> {
  const start = query.cursor ?? 0;
  const limit = query.limit ?? PICK_DEFAULT_LIMIT;
  const end = start + limit;
  return { results: all.slice(start, end), nextCursor: end < all.length ? end : null };
}
