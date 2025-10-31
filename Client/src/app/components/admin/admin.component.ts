import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { TagService, Tag } from '../../services/tag.service';
import { PostService, Post, CreatePostData } from '../../services/post.service';
import { CommentService, Comment } from '../../services/comment.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.scss']
})
export class AdminComponent implements OnInit {
  currentUser: any;
  activeSection: string = 'home';
  users: any[] = [];
  tags: Tag[] = [];
  posts: Post[] = [];
  comments: Comment[] = [];
  isLoading: boolean = false;
  
  // User form
  showUserForm: boolean = false;
  editingUser: any | null = null;
  userFormData = {
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    password: '',
    role: 'user'
  };
  userError: string = '';
  userSuccess: string = '';
  
  // Tag form
  showTagForm: boolean = false;
  newTagName: string = '';
  newTagDescription: string = '';
  editingTag: Tag | null = null;
  tagError: string = '';
  tagSuccess: string = '';

  // Post form
  showPostForm: boolean = false;
  editingPost: Post | null = null;
  postFormData: CreatePostData = {
    title: '',
    content: '',
    tags: [],
    published: true
  };
  selectedImage: File | null = null;
  imagePreview: string | null = null;
  postError: string = '';
  postSuccess: string = '';

  constructor(
    private authService: AuthService,
    private tagService: TagService,
    private postService: PostService,
    private commentService: CommentService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (user && user.role !== 'admin') {
        this.router.navigate(['/dashboard']);
      }
    });
    // Load initial data for the dashboard overview
    this.loadUsers();
    this.loadTags();
    this.loadPosts();
  }

  setActiveSection(section: string): void {
    this.activeSection = section;
    if (section === 'users') {
      this.loadUsers();
    } else if (section === 'tags') {
      this.loadTags();
    } else if (section === 'posts') {
      this.loadPosts();
      // Load tags for the post form
      if (this.tags.length === 0) {
        this.loadTags();
      }
    } else if (section === 'comments') {
      this.loadComments();
    }
  }

  // Comments Management Methods
  loadComments(): void {
    this.isLoading = true;
    this.cdr.detectChanges();
    this.commentService.getAllComments().subscribe({
      next: (response) => {
        this.comments = response.comments;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading comments:', error);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  editComment(comment: Comment): void {
    const newContent = prompt('Edit comment:', comment.content);
    if (newContent && newContent.trim() && newContent !== comment.content) {
      this.commentService.updateComment(comment._id, newContent.trim()).subscribe({
        next: () => {
          this.loadComments();
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Failed to update comment:', error);
          alert('Failed to update comment');
        }
      });
    }
  }

  deleteComment(commentId: string): void {
    if (!confirm('Are you sure you want to delete this comment?')) return;
    this.commentService.deleteComment(commentId).subscribe({
      next: () => {
        this.loadComments();
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Failed to delete comment:', error);
      }
    });
  }

  loadUsers(): void {
    this.isLoading = true;
    this.cdr.detectChanges();
    this.authService.getAllUsers().subscribe({
      next: (response) => {
        this.users = response.users;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading users:', error);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // User Management Methods
  openUserForm(): void {
    this.showUserForm = true;
    this.editingUser = null;
    this.userFormData = {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      role: 'user'
    };
    this.userError = '';
    this.userSuccess = '';
    this.cdr.detectChanges();
  }

  editUser(user: any): void {
    this.editingUser = { ...user };
    this.userFormData = {
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      username: user.username,
      email: user.email,
      password: '', // Don't populate password for editing
      role: user.role
    };
    this.showUserForm = true;
    this.userError = '';
    this.userSuccess = '';
    this.cdr.detectChanges();
  }

  createUser(): void {
    if (!this.userFormData.username.trim() || !this.userFormData.email.trim() || !this.userFormData.password.trim()) {
      this.userError = 'Username, email, and password are required';
      this.cdr.detectChanges();
      return;
    }

    if (this.userFormData.password.length < 6) {
      this.userError = 'Password must be at least 6 characters';
      this.cdr.detectChanges();
      return;
    }

    this.userError = '';
    this.userSuccess = '';

    // Use the admin create user endpoint which accepts role
    this.authService.adminCreateUser({
      firstName: this.userFormData.firstName || undefined,
      lastName: this.userFormData.lastName || undefined,
      username: this.userFormData.username,
      email: this.userFormData.email,
      password: this.userFormData.password,
      role: this.userFormData.role
    }).subscribe({
      next: (response) => {
        this.userSuccess = 'User created successfully!';
        this.closeUserForm();
        this.loadUsers();
        this.cdr.detectChanges();
        setTimeout(() => {
          this.userSuccess = '';
          this.cdr.detectChanges();
        }, 3000);
      },
      error: (error) => {
        this.userError = error.error?.message || 'Failed to create user';
        this.cdr.detectChanges();
      }
    });
  }

  updateUser(): void {
    if (!this.editingUser || !this.userFormData.username.trim() || !this.userFormData.email.trim()) {
      this.userError = 'Username and email are required';
      this.cdr.detectChanges();
      return;
    }

    this.userError = '';
    this.userSuccess = '';

    const updateData: any = {
      firstName: this.userFormData.firstName || undefined,
      lastName: this.userFormData.lastName || undefined,
      username: this.userFormData.username,
      email: this.userFormData.email,
      role: this.userFormData.role
    };

    this.authService.adminUpdateUser(this.editingUser.id, updateData).subscribe({
      next: (response) => {
        this.userSuccess = 'User updated successfully!';
        this.closeUserForm();
        this.loadUsers();
        this.cdr.detectChanges();
        setTimeout(() => {
          this.userSuccess = '';
          this.cdr.detectChanges();
        }, 3000);
      },
      error: (error) => {
        this.userError = error.error?.message || 'Failed to update user';
        this.cdr.detectChanges();
      }
    });
  }

  closeUserForm(): void {
    this.showUserForm = false;
    this.editingUser = null;
    this.userFormData = {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      role: 'user'
    };
    this.userError = '';
    this.cdr.detectChanges();
  }

  deleteUser(userId: string): void {
    if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      this.authService.adminDeleteUser(userId).subscribe({
        next: () => {
          this.userSuccess = 'User deleted successfully!';
          this.loadUsers();
          this.cdr.detectChanges();
          setTimeout(() => {
            this.userSuccess = '';
            this.cdr.detectChanges();
          }, 3000);
        },
        error: (error) => {
          this.userError = error.error?.message || 'Failed to delete user';
          this.cdr.detectChanges();
          setTimeout(() => {
            this.userError = '';
            this.cdr.detectChanges();
          }, 3000);
        }
      });
    }
  }

  // Tag Management Methods
  loadTags(): void {
    console.log('Loading tags...');
    this.isLoading = true;
    this.cdr.detectChanges();
    this.tagService.getAllTags().subscribe({
      next: (tags) => {
        console.log('Tags loaded:', tags);
        this.tags = tags;
        this.isLoading = false;
        console.log('isLoading:', this.isLoading, 'tags.length:', this.tags.length);
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading tags:', error);
        this.tagError = 'Failed to load tags';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  createTag(): void {
    if (!this.newTagName.trim()) {
      this.tagError = 'Tag name is required';
      this.cdr.detectChanges();
      return;
    }

    this.tagError = '';
    this.tagSuccess = '';

    this.tagService.createTag(this.newTagName.trim(), this.newTagDescription.trim()).subscribe({
      next: (response) => {
        this.tagSuccess = 'Tag created successfully!';
        this.newTagName = '';
        this.newTagDescription = '';
        this.showTagForm = false;
        this.loadTags();
        this.cdr.detectChanges();
        setTimeout(() => {
          this.tagSuccess = '';
          this.cdr.detectChanges();
        }, 3000);
      },
      error: (error) => {
        this.tagError = error.error?.message || 'Failed to create tag';
        this.cdr.detectChanges();
      }
    });
  }

  editTag(tag: Tag): void {
    this.editingTag = { ...tag };
    this.newTagName = tag.name;
    this.newTagDescription = tag.description;
    this.showTagForm = true;
    this.cdr.detectChanges();
  }

  updateTag(): void {
    if (!this.editingTag || !this.newTagName.trim()) {
      this.tagError = 'Tag name is required';
      this.cdr.detectChanges();
      return;
    }

    this.tagError = '';
    this.tagSuccess = '';

    this.tagService.updateTag(this.editingTag._id, this.newTagName.trim(), this.newTagDescription.trim()).subscribe({
      next: (response) => {
        this.tagSuccess = 'Tag updated successfully!';
        this.cancelEdit();
        this.loadTags();
        this.cdr.detectChanges();
        setTimeout(() => {
          this.tagSuccess = '';
          this.cdr.detectChanges();
        }, 3000);
      },
      error: (error) => {
        this.tagError = error.error?.message || 'Failed to update tag';
        this.cdr.detectChanges();
      }
    });
  }

  openTagForm(): void {
    this.showTagForm = true;
    this.editingTag = null;
    this.newTagName = '';
    this.newTagDescription = '';
    this.tagError = '';
    this.tagSuccess = '';
    this.cdr.detectChanges();
  }

  cancelEdit(): void {
    this.editingTag = null;
    this.newTagName = '';
    this.newTagDescription = '';
    this.tagError = '';
    this.showTagForm = false;
    this.cdr.detectChanges();
  }

  deleteTag(tagId: string): void {
    if (confirm('Are you sure you want to delete this tag?')) {
      this.tagService.deleteTag(tagId).subscribe({
        next: () => {
          this.tagSuccess = 'Tag deleted successfully!';
          this.loadTags();
          this.cdr.detectChanges();
          setTimeout(() => {
            this.tagSuccess = '';
            this.cdr.detectChanges();
          }, 3000);
        },
        error: (error) => {
          this.tagError = error.error?.message || 'Failed to delete tag';
          this.cdr.detectChanges();
        }
      });
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  goToProfile(): void {
    this.router.navigate(['/profile']);
  }

  goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  getAvatarUrl(user: any): string {
    if (user?.avatar) {
      if (user.avatar.startsWith('http')) {
        return user.avatar;
      }
      return `http://localhost:3000${user.avatar}`;
    }
    return `https://ui-avatars.com/api/?name=${user?.username || 'User'}&background=2ecc71&color=fff&size=80`;
  }

  // Post Management Methods
  loadPosts(): void {
    this.isLoading = true;
    this.cdr.detectChanges();
    this.postService.getAllPosts().subscribe({
      next: (response) => {
        this.posts = response.posts;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading posts:', error);
        this.postError = 'Failed to load posts';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  openPostForm(): void {
    this.showPostForm = true;
    this.editingPost = null;
    this.postFormData = {
      title: '',
      content: '',
      tags: [],
      published: true
    };
    this.selectedImage = null;
    this.imagePreview = null;
    this.postError = '';
    this.postSuccess = '';
    this.cdr.detectChanges();
  }

  editPost(post: Post): void {
    this.editingPost = { ...post };
    this.postFormData = {
      title: post.title,
      content: post.content,
      tags: post.tags.map(t => t._id),
      published: post.published
    };
    this.imagePreview = post.image ? this.getPostImageUrl(post) : null;
    this.showPostForm = true;
    this.postError = '';
    this.postSuccess = '';
    this.cdr.detectChanges();
  }

  createPost(): void {
    if (!this.postFormData.title.trim() || !this.postFormData.content.trim()) {
      this.postError = 'Title and content are required';
      this.cdr.detectChanges();
      return;
    }

    this.postError = '';
    this.postSuccess = '';

    this.postService.createPost(this.postFormData, this.selectedImage || undefined).subscribe({
      next: (response) => {
        this.postSuccess = 'Post created successfully!';
        this.closePostForm();
        this.loadPosts();
        this.cdr.detectChanges();
        setTimeout(() => {
          this.postSuccess = '';
          this.cdr.detectChanges();
        }, 3000);
      },
      error: (error) => {
        this.postError = error.error?.message || 'Failed to create post';
        this.cdr.detectChanges();
      }
    });
  }

  updatePost(): void {
    if (!this.editingPost || !this.postFormData.title.trim() || !this.postFormData.content.trim()) {
      this.postError = 'Title and content are required';
      this.cdr.detectChanges();
      return;
    }

    this.postError = '';
    this.postSuccess = '';

    this.postService.updatePost(this.editingPost._id, this.postFormData, this.selectedImage || undefined).subscribe({
      next: (response) => {
        this.postSuccess = 'Post updated successfully!';
        this.closePostForm();
        this.loadPosts();
        this.cdr.detectChanges();
        setTimeout(() => {
          this.postSuccess = '';
          this.cdr.detectChanges();
        }, 3000);
      },
      error: (error) => {
        this.postError = error.error?.message || 'Failed to update post';
        this.cdr.detectChanges();
      }
    });
  }

  closePostForm(): void {
    this.showPostForm = false;
    this.editingPost = null;
    this.postFormData = {
      title: '',
      content: '',
      tags: [],
      published: true
    };
    this.selectedImage = null;
    this.imagePreview = null;
    this.postError = '';
    this.cdr.detectChanges();
  }

  deletePost(postId: string): void {
    if (confirm('Are you sure you want to delete this post?')) {
      this.postService.deletePost(postId).subscribe({
        next: () => {
          this.postSuccess = 'Post deleted successfully!';
          this.loadPosts();
          this.cdr.detectChanges();
          setTimeout(() => {
            this.postSuccess = '';
            this.cdr.detectChanges();
          }, 3000);
        },
        error: (error) => {
          this.postError = error.error?.message || 'Failed to delete post';
          this.cdr.detectChanges();
        }
      });
    }
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.selectedImage = input.files[0];
      
      // Create image preview
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imagePreview = e.target.result;
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(this.selectedImage);
    }
  }

  togglePostTagSelection(tagId: string): void {
    const index = this.postFormData.tags?.indexOf(tagId) ?? -1;
    if (index > -1) {
      this.postFormData.tags?.splice(index, 1);
    } else {
      if (!this.postFormData.tags) {
        this.postFormData.tags = [];
      }
      this.postFormData.tags.push(tagId);
    }
    this.cdr.detectChanges();
  }

  isPostTagSelected(tagId: string): boolean {
    return this.postFormData.tags?.includes(tagId) ?? false;
  }

  getPostImageUrl(post: Post): string {
    if (post.image) {
      if (post.image.startsWith('http')) {
        return post.image;
      }
      return `http://localhost:3000${post.image}`;
    }
    return 'https://via.placeholder.com/150x100/2ecc71/ffffff?text=No+Image';
  }

  getAuthorName(post: Post): string {
    return post.author?.username || 'Unknown';
  }

  getTagNames(post: Post): string {
    return post.tags.map(t => t.name).join(', ') || '-';
  }

  getUserFullName(user: any): string {
    const firstName = user.firstName || '';
    const lastName = user.lastName || '';
    const fullName = `${firstName} ${lastName}`.trim();
    return fullName || '-';
  }

  getPostTitle(comment: Comment): string {
    if (typeof comment.post === 'string') {
      // If post is just an ID, find the post in our posts array
      const post = this.posts.find(p => p._id === comment.post);
      return post?.title || comment.post;
    }
    // If post is populated as an object
    return (comment.post as any)?.title || '-';
  }

  getCommentAuthorName(comment: Comment): string {
    const author: any = comment.author;

    // If author is a populated object
    if (author && typeof author !== 'string') {
      if (author.username) return author.username;
      if (author.firstName || author.lastName) return `${author.firstName || ''} ${author.lastName || ''}`.trim();
      const authorId = author._id || author.id;
      if (authorId) {
        const user = this.users.find(u => u._id === authorId || u.id === authorId);
        if (user) return this.getUserFullName(user) || user.username || '-';
      }
    }

    // If author is a string id, try to find the user in loaded users
    if (typeof author === 'string') {
      const user = this.users.find(u => u._id === author || u.id === author);
      if (user) return this.getUserFullName(user) || user.username || '-';
    }

    return '-';
  }
}
