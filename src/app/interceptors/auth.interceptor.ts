
import {
  inject,
  PLATFORM_ID
} from '@angular/core';

import { isPlatformBrowser } from '@angular/common';

import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const platformId = inject(PLATFORM_ID);

  // Check whether the application is running in the browser
  if (!isPlatformBrowser(platformId)) {
    return next(req);
  }

  // Retrieve JWT token from localStorage
  const token = localStorage.getItem('learnify_token');

  // Attach JWT token to the request
  if (token) {
    const authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });

    return next(authReq);
  }

  return next(req);
};
