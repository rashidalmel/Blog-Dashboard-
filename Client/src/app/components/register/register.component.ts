import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent {
  firstName: string = '';
  lastName: string = '';
  username: string = '';
  email: string = '';
  password: string = '';
  confirmPassword: string = '';
  isLoading: boolean = false;
  errorMessage: string = '';
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;
  firstNameTouched: boolean = false;
  lastNameTouched: boolean = false;
  usernameTouched: boolean = false;
  emailTouched: boolean = false;
  passwordTouched: boolean = false;
  confirmPasswordTouched: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  onUsernameBlur(): void {
    this.usernameTouched = true;
  }

  onFirstNameBlur(): void {
    this.firstNameTouched = true;
  }

  onLastNameBlur(): void {
    this.lastNameTouched = true;
  }

  onEmailBlur(): void {
    this.emailTouched = true;
  }

  onPasswordBlur(): void {
    this.passwordTouched = true;
  }

  onConfirmPasswordBlur(): void {
    this.confirmPasswordTouched = true;
  }

  isUsernameValid(): boolean {
    return this.username.length >= 3;
  }

  isFirstNameValid(): boolean {
    return this.firstName.trim().length >= 1;
  }

  isLastNameValid(): boolean {
    return this.lastName.trim().length >= 1;
  }

  isEmailValid(): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(this.email);
  }

  isPasswordValid(): boolean {
    return this.password.length >= 6;
  }

  isConfirmPasswordValid(): boolean {
    return this.confirmPassword === this.password && this.password.length > 0;
  }

  getPasswordStrength(): { strength: string; percentage: number; color: string } {
    if (!this.password) {
      return { strength: '', percentage: 0, color: '' };
    }

    let score = 0;
    
    // Length check
    if (this.password.length >= 6) score += 25;
    if (this.password.length >= 10) score += 25;
    
    // Character variety
    if (/[a-z]/.test(this.password) && /[A-Z]/.test(this.password)) score += 20;
    if (/\d/.test(this.password)) score += 15;
    if (/[^a-zA-Z0-9]/.test(this.password)) score += 15;

    if (score <= 40) {
      return { strength: 'Weak', percentage: score, color: '#fc8181' };
    } else if (score <= 70) {
      return { strength: 'Medium', percentage: score, color: '#f6ad55' };
    } else {
      return { strength: 'Strong', percentage: score, color: '#48bb78' };
    }
  }

  isFormValid(): boolean {
    return this.isFirstNameValid() &&
           this.isLastNameValid() &&
           this.isUsernameValid() && 
           this.isEmailValid() && 
           this.isPasswordValid() && 
           this.isConfirmPasswordValid();
  }

  onSubmit(): void {
    this.firstNameTouched = true;
    this.lastNameTouched = true;
    this.usernameTouched = true;
    this.emailTouched = true;
    this.passwordTouched = true;
    this.confirmPasswordTouched = true;

    if (!this.firstName || !this.lastName || !this.username || !this.email || !this.password || !this.confirmPassword) {
      this.errorMessage = 'Please fill in all fields';
      return;
    }

    if (!this.isEmailValid()) {
      this.errorMessage = 'Please enter a valid email address';
      return;
    }

    if (!this.isUsernameValid()) {
      this.errorMessage = 'Username must be at least 3 characters';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match';
      return;
    }

    if (this.password.length < 6) {
      this.errorMessage = 'Password must be at least 6 characters long';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.register(this.username, this.email, this.password, this.firstName, this.lastName).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.error?.message || 'Registration failed. Please try again.';
      }
    });
  }
}
