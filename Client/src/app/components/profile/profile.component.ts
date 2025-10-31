import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, User } from '../../services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {
  currentUser: User | null = null;
  isLoading: boolean = true;
  isUploading: boolean = false;
  uploadError: string = '';
  uploadSuccess: string = '';
  isEditing: boolean = false;
  saveLoading: boolean = false;
  saveError: string = '';
  saveSuccess: string = '';

  editFirstName: string = '';
  editLastName: string = '';
  editUsername: string = '';
  editEmail: string = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Keep loading until we know auth status and fetched profile
    if (!this.authService.isAuthenticated()) {
      this.isLoading = false;
      this.router.navigate(['/login']);
      return;
    }

    // First check if user is already loaded in the service
    const existingUser = this.authService.getCurrentUserValue();
    if (existingUser) {
      this.currentUser = existingUser;
      this.isLoading = false;
      this.editFirstName = this.currentUser.firstName || '';
      this.editLastName = this.currentUser.lastName || '';
      this.editUsername = this.currentUser.username;
      this.editEmail = this.currentUser.email;
    } else {
      // If not, fetch from API
      this.authService.getCurrentUser().subscribe({
        next: (resp) => {
          this.currentUser = resp.user;
          this.isLoading = false;
          if (this.currentUser) {
            this.editFirstName = this.currentUser.firstName || '';
            this.editLastName = this.currentUser.lastName || '';
            this.editUsername = this.currentUser.username;
            this.editEmail = this.currentUser.email;
          }
        },
        error: (error) => {
          console.error('ProfileComponent: Error fetching user:', error);
          this.isLoading = false;
          this.router.navigate(['/login']);
        }
      });
    }
  }

  goBack(): void {
    if (this.currentUser?.role === 'admin') {
      this.router.navigate(['/admin']);
    } else {
      this.router.navigate(['/dashboard']);
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        this.uploadError = 'Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed.';
        this.uploadSuccess = '';
        return;
      }

      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.uploadError = 'File size must be less than 5MB.';
        this.uploadSuccess = '';
        return;
      }

      this.uploadAvatar(file);
    }
  }

  uploadAvatar(file: File): void {
    this.isUploading = true;
    this.uploadError = '';
    this.uploadSuccess = '';

    this.authService.updateAvatar(file).subscribe({
      next: (response) => {
        this.isUploading = false;
        this.uploadSuccess = 'Avatar updated successfully!';
        this.uploadError = '';
        
        // Clear success message after 3 seconds
        setTimeout(() => {
          this.uploadSuccess = '';
        }, 3000);
      },
      error: (error) => {
        this.isUploading = false;
        this.uploadError = error.error?.message || 'Failed to upload avatar. Please try again.';
        this.uploadSuccess = '';
      }
    });
  }

  triggerFileInput(): void {
    const fileInput = document.getElementById('avatarInput') as HTMLInputElement;
    if (fileInput) {
      fileInput.click();
    }
  }

  getAvatarUrl(): string {
    if (this.currentUser?.avatar) {
      // If avatar is a full URL (ui-avatars), use it as is
      if (this.currentUser.avatar.startsWith('http')) {
        return this.currentUser.avatar;
      }
      // If it's a local path, prepend the API URL
      return `http://localhost:3000${this.currentUser.avatar}`;
    }
    // Fallback to default avatar
    const name = [this.currentUser?.firstName, this.currentUser?.lastName].filter(Boolean).join(' ') || this.currentUser?.username || 'User';
    return `https://ui-avatars.com/api/?name=${name}&background=2ecc71&color=fff&size=200`;
  }

  startEdit(): void {
    if (!this.currentUser) return;
    this.isEditing = true;
    this.saveError = '';
    this.saveSuccess = '';
    this.editFirstName = this.currentUser.firstName || '';
    this.editLastName = this.currentUser.lastName || '';
    this.editUsername = this.currentUser.username;
    this.editEmail = this.currentUser.email;
  }

  cancelEdit(): void {
    this.isEditing = false;
    this.saveError = '';
    this.saveSuccess = '';
  }

  isEditValid(): boolean {
    return this.editUsername.trim().length >= 3 && /[^\s@]+@[^\s@]+\.[^\s@]+/.test(this.editEmail);
  }

  saveProfile(): void {
    if (!this.isEditValid()) {
      this.saveError = 'Please provide a valid username and email.';
      return;
    }
    this.saveLoading = true;
    this.saveError = '';
    this.saveSuccess = '';
    this.authService.updateProfile({
      firstName: this.editFirstName || undefined,
      lastName: this.editLastName || undefined,
      username: this.editUsername,
      email: this.editEmail
    }).subscribe({
      next: (resp) => {
        this.saveLoading = false;
        this.saveSuccess = 'Profile updated successfully!';
        this.isEditing = false;
        setTimeout(() => { this.saveSuccess = ''; }, 3000);
      },
      error: (error) => {
        this.saveLoading = false;
        this.saveError = error.error?.message || 'Failed to update profile.';
      }
    });
  }
}
