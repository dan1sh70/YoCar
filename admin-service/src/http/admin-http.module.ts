import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AdminHttpService } from './admin-http.service';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [AdminHttpService],
  exports: [AdminHttpService],
})
export class AdminHttpModule {}
