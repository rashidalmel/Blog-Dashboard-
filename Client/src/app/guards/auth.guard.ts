import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { map, take, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

export const authGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // If there's no token, redirect immediately
  if (!authService.isAuthenticated()) {
    router.navigate(['/login']);
    return false;
  }

  // If user is already loaded, allow access immediately
  const existing = authService.getCurrentUserValue();
  if (existing) return true;

  // Otherwise, fetch the current user from the API and wait for the response
  return authService.getCurrentUser().pipe(
    take(1),
    map(() => true),
    catchError((err) => {
      // If fetching fails (invalid token, network issue) redirect to login
      router.navigate(['/login']);
      return of(false);
    })
  );
};
