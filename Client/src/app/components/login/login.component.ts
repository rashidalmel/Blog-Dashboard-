import { Component, ChangeDetectorRef } from '@angular/core';
import { finalize } from 'rxjs';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  isLoading: boolean = false;
  errorMessage: string = '';
  showPassword: boolean = false;
  emailTouched: boolean = false;
  passwordTouched: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService
  ) {}

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onEmailBlur(): void {
    this.emailTouched = true;
  }

  onPasswordBlur(): void {
    this.passwordTouched = true;
  }

  isEmailValid(): boolean {
    if (!this.email) return false;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(this.email) || this.email.length >= 3;
  }

  isPasswordValid(): boolean {
    return this.password.length >= 6;
  }

  isFormValid(): boolean {
    return this.isEmailValid() && this.isPasswordValid();
  }

  onSubmit(): void {
    this.emailTouched = true;
    this.passwordTouched = true;

    if (!this.email || !this.password) {
      this.errorMessage = 'Please fill in all fields';
      return;
    }

    if (!this.isFormValid()) {
      this.errorMessage = 'Please enter valid credentials';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.login(this.email, this.password).pipe(
      finalize(() => {
        // Ensure loading flag is always cleared when the request finishes
        this.isLoading = false;
        // Make sure view is updated (cover cases where finalize runs outside CD)
        try { this.cdr.detectChanges(); } catch {}
      })
    ).subscribe({
      next: (response) => {
        // Redirect based on user role
        if (response?.user?.role === 'admin') {
          this.router.navigate(['/admin']);
        } else {
          this.router.navigate(['/dashboard']);
        }
      },
      error: (error) => {
        // Log error for debugging and set a user-visible message from several possible shapes
        // so 401 responses like { message: 'Invalid credentials' } are shown.
        console.error('Login error:', error);
        const serverMessage = error?.error?.message || error?.message || (typeof error === 'string' ? error : null);
        this.errorMessage = serverMessage || 'Login failed. Please try again.';
        console.log('set errorMessage ->', this.errorMessage);
        
        // show a global toast as well for visibility
        this.toastService.showError(this.errorMessage);
        
        // Force change detection to ensure UI updates
        this.cdr.detectChanges();
      }
    });
  }
}
