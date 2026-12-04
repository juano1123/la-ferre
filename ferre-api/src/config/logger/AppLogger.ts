import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class AppLogger {
  constructor(private readonly logger: Logger) {}

  error(message: string, context: string) {
    this.logger.error(message, context);
  }

  warn(message: string, context: string) {
    this.logger.warn(message, context);
  }

  log(message: string, context: string) {
    this.logger.log(message, context);
  }

  debug(message: string, context: string) {
    this.logger.debug(message, context);
  }

  verbose(message: string, context: string) {
    this.logger.verbose(message, context);
  }
}
