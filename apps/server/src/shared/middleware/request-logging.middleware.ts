import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { createWriteStream, WriteStream } from 'node:fs';
import { join } from 'node:path';

/** Grows forever — cleared by hand per ops convention, not rotated here. */
const REQUEST_LOG_FILE = join(process.cwd(), 'request-log.txt');

/**
 * Logs every API request once it finishes: method, path, status code, how
 * long it took, and how much heap memory it added (or freed) along the way.
 * Attached globally in AppModule so every route gets a line, including ones
 * that end in an exception filter rather than a normal controller return.
 * Written both to the console and to REQUEST_LOG_FILE, so requests can be
 * reviewed in production without needing a console/log aggregator.
 */
@Injectable()
export class RequestLoggingMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');
  private readonly fileStream: WriteStream;

  constructor() {
    this.fileStream = createWriteStream(REQUEST_LOG_FILE, { flags: 'a' });
    this.fileStream.on('error', (err) => this.logger.error(`Failed writing ${REQUEST_LOG_FILE}: ${err.message}`));
  }

  use(req: Request, res: Response, next: NextFunction) {
    const startedAt = process.hrtime.bigint();
    const startMemory = process.memoryUsage().heapUsed;

    res.once('finish', () => {
      const durationMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;
      const memoryDeltaKb = (process.memoryUsage().heapUsed - startMemory) / 1024;
      const sign = memoryDeltaKb >= 0 ? '+' : '';
      const line = `${req.method} ${req.originalUrl} ${res.statusCode} ${durationMs.toFixed(1)}ms ${sign}${memoryDeltaKb.toFixed(1)}KB`;

      this.logger.log(line);
      this.fileStream.write(`${new Date().toISOString()} ${line}\n`);
    });

    next();
  }
}
