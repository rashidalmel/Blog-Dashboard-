import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { map, take, filter } from 'rxjs/operators';

export const adminGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Wait for user data to load (skip null values on initial load)
  return authService.currentUser$.pipe(
    filter(user => user !== null || !authService.isAuthenticated()),
    take(1),
    map(user => {
      if (authService.isAuthenticated() && authService.isAdmin()) {
        return true;
      }
      
      // If authenticated but not admin, go to dashboard
      if (authService.isAuthenticated()) {
        router.navigate(['/dashboard']);
      } else {
        router.navigate(['/login']);
      }
      return false;
    })
  );
};
