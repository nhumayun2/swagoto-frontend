import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.token();

  const needsAuth = req.url.startsWith('/api/admin') || req.url.startsWith('/api/auth/me') || req.url.startsWith('/api/auth/change-password');
  const authReq =
    token && needsAuth
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req;

  return next(authReq).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 && needsAuth) {
        auth.logout(true);
      }
      return throwError(() => err);
    })
  );
};
