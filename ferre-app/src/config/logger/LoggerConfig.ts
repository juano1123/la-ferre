import { Global, Logger, Module } from '@nestjs/common';
import { AppLogger } from './AppLogger';

@Global()
@Module({
  providers: [AppLogger, Logger],
  exports: [AppLogger],
})
export class LoggerConfig {}
