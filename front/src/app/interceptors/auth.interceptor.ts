import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.getToken();

  if (token) {
    const clonada = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`)
    });
    return next(clonada);
  }

  return next(req);
};
