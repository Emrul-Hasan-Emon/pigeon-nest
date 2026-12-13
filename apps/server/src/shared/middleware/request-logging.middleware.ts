import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

/**
 * Logs every API request once it finishes: method, path, status code, how
 * long it took, and how much heap memory it added (or freed) along the way.
 * Attached globally in AppModule so every route gets a line, including ones
 * that end in an exception filter rather than a normal controller return.
 */
@Injectable()
export class RequestLoggingMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction) {
    const startedAt = process.hrtime.bigint();
    const startMemory = process.memoryUsage().heapUsed;

    res.once('finish', () => {
      const durationMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;
      const memoryDeltaKb = (process.memoryUsage().heapUsed - startMemory) / 1024;
      const sign = memoryDeltaKb >= 0 ? '+' : '';

      this.logger.log(
        `${req.method} ${req.originalUrl} ${res.statusCode} ${durationMs.toFixed(1)}ms ${sign}${memoryDeltaKb.toFixed(1)}KB`,
      );
    });

    next();
  }
}
