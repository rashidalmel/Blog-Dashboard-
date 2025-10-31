import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, User } from '../../services/auth.service';
import { TagService, Tag } from '../../services/tag.service';
import { PostService, Post } from '../../services/post.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  currentUser: User | null = null;
  tags: Tag[] = [];
  isLoadingTags: boolean = false;
  selectedTag: Tag | null = null;
  users: User[] = [];
  isLoadingUsers: boolean = false;
  editUserId: string | null = null;
  edit: { firstName: string; lastName: string; username: string; email: string; role: string } = {
    firstName: '', lastName: '', username: '', email: '', role: 'user'
  };
  
  // Posts
  posts: Post[] = [];
  isLoadingPosts: boolean = false;
  
  // Footer
  currentYear: number = new Date().getFullYear();

  constructor(
    private authService: AuthService,
    private tagService: TagService,
    private postService: PostService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      // Dashboard is now public - no redirect needed
    });
    
    // Load tags/categories and posts
    this.loadTags();
    this.loadPosts();
    this.loadUsersIfAdmin();
  }

  loadTags(): void {
    this.isLoadingTags = true;
    this.cdr.detectChanges();
    this.tagService.getAllTags().subscribe({
      next: (tags) => {
        this.tags = tags;
        this.isLoadingTags = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading tags:', error);
        this.isLoadingTags = false;
        this.cdr.detectChanges();
      }
    });
  }

  selectTag(tag: Tag): void {
    // mark selected for UI and potential filtering/navigation
    if (this.selectedTag?.slug === tag.slug) {
      this.selectedTag = null;
      this.loadPosts(); // Load all posts
    } else {
      this.selectedTag = tag;
      this.loadPosts(tag._id); // Filter by tag
    }
    this.cdr.detectChanges();
  }

  loadUsersIfAdmin(): void {
    if (this.currentUser?.role !== 'admin') return;
    this.isLoadingUsers = true;
    this.authService.getAllUsers().subscribe({
      next: (resp) => {
        this.users = resp.users;
        this.isLoadingUsers = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoadingUsers = false;
        this.cdr.detectChanges();
      }
    });
  }

  startEditUser(user: User): void {
    this.editUserId = user.id;
    this.edit = {
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      username: user.username,
      email: user.email,
      role: user.role
    };
  }

  cancelEditUser(): void {
    this.editUserId = null;
  }

  saveUser(): void {
    if (!this.editUserId) return;
    this.authService.adminUpdateUser(this.editUserId, this.edit).subscribe({
      next: (resp) => {
        const idx = this.users.findIndex(u => u.id === this.editUserId);
        if (idx !== -1) this.users[idx] = resp.user;
        this.editUserId = null;
        this.cdr.detectChanges();
      },
      error: () => {}
    });
  }

  deleteUser(id: string): void {
    if (!confirm('Delete this user?')) return;
    this.authService.adminDeleteUser(id).subscribe({
      next: () => {
        this.users = this.users.filter(u => u.id !== id);
        this.cdr.detectChanges();
      },
      error: () => {}
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  goToProfile(): void {
    this.router.navigate(['/profile']);
  }

  goToAdmin(): void {
    this.router.navigate(['/admin']);
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }

  goToRegister(): void {
    this.router.navigate(['/register']);
  }

  goToPost(postId: string): void {
    this.router.navigate(['/post', postId]);
  }

  getAvatarUrl(): string {
    if (this.currentUser?.avatar) {
      if (this.currentUser.avatar.startsWith('http')) {
        return this.currentUser.avatar;
      }
      return `http://localhost:3000${this.currentUser.avatar}`;
    }
    return `https://ui-avatars.com/api/?name=${this.currentUser?.username || 'User'}&background=2ecc71&color=fff&size=80`;
  }

  // Post Methods
  loadPosts(tagId?: string): void {
    this.isLoadingPosts = true;
    this.cdr.detectChanges();
    
    const params = tagId ? { tag: tagId } : {};
    
    this.postService.getAllPosts(params).subscribe({
      next: (response) => {
        this.posts = response.posts;
        this.isLoadingPosts = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading posts:', error);
        this.isLoadingPosts = false;
        this.cdr.detectChanges();
      }
    });
  }

  getPostImageUrl(post: Post): string {
    if (post.image) {
      if (post.image.startsWith('http')) {
        return post.image;
      }
      return `http://localhost:3000${post.image}`;
    }
    return 'https://via.placeholder.com/400x250/2ecc71/ffffff?text=No+Image';
  }

  getAuthorAvatar(post: Post): string {
    if (post.author?.avatar) {
      if (post.author.avatar.startsWith('http')) {
        return post.author.avatar;
      }
      return `http://localhost:3000${post.author.avatar}`;
    }
    return `https://ui-avatars.com/api/?name=${post.author?.username || 'User'}&background=3498db&color=fff&size=50`;
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  getIconUrl(): string {
    return '/assets/icon.png';
  }
}
