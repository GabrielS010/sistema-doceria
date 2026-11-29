import { Module } from '@nestjs/common';
import { DocesService } from './doces.service';
import { DocesController } from './doces.controller';

@Module({
  controllers: [DocesController],
  providers: [DocesService],
})
export class DocesModule {}