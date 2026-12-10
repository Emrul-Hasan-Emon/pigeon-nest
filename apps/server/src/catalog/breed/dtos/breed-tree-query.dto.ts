import { IsOptional, IsString } from 'class-validator';

export class BreedTreeQueryDto {
  @IsOptional()
  @IsString()
  breedName?: string;
}
