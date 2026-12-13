import { Transform } from 'class-transformer';
import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { AdminRole } from '../../database/enums/admin-role.enum';
import { trimString } from '../../shared/utils/transform.util';

export class CreateAdminDto {
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail()
  @MaxLength(255)
  email: string;

  // bcrypt only uses the first 72 bytes, so longer passwords are refused.
  @IsString()
  @MinLength(6)
  @MaxLength(72)
  password: string;

  // Defaults to ADMIN when omitted.
  @IsOptional()
  @IsEnum(AdminRole)
  role?: AdminRole;
}
