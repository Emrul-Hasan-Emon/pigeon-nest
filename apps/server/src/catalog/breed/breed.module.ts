import { Module } from '@nestjs/common';
import { AdminBreedController } from './controllers/admin-breed.controller';
import { AdminBreedService } from './services/admin-breed.service';

@Module({
  controllers: [AdminBreedController],
  providers: [AdminBreedService],
  exports: [AdminBreedService],
})
export class BreedModule {}
