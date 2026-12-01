import {
  type CallHandler,
  type ExecutionContext,
  Inject,
  Injectable,
  type NestInterceptor,
} from '@nestjs/common';
import type { StoredUpload } from '@nestjs/storage';
import { catchError, from, mergeMap, type Observable, throwError } from 'rxjs';

import { BOOK_COVERS, type IBookCovers } from './book-covers.service.js';

/**
 * A cover is stored before the body is validated, so a request that fails after the
 * upload (a missing title, a database error the service didn't catch) would leave an
 * orphan file behind. This removes it.
 */
@Injectable()
export class RemoveStoredCoverOnErrorInterceptor implements NestInterceptor {
  constructor(@Inject(BOOK_COVERS) private readonly bookCovers: IBookCovers) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context
      .switchToHttp()
      .getRequest<{ file?: StoredUpload }>();

    return next.handle().pipe(
      catchError((error: unknown) => {
        const key = request.file?.key;

        if (!key) {
          return throwError(() => error);
        }

        return from(this.bookCovers.delete(key).catch(() => undefined)).pipe(
          mergeMap(() => throwError(() => error)),
        );
      }),
    );
  }
}
