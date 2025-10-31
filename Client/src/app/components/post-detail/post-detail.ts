import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService, User } from '../../services/auth.service';
import { PostService, Post } from '../../services/post.service';
import { CommentService, Comment } from '../../services/comment.service';

@Component({
  selector: 'app-post-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './post-detail.html',
  styleUrls: ['./post-detail.scss']
})
export class PostDetailComponent implements OnInit {
  post: Post | null = null;
  comments: Comment[] = [];
  currentUser: User | null = null;
  isLoadingPost: boolean = true;
  isLoadingComments: boolean = true;
  newComment: string = '';
  commentError: string = '';
  commentSuccess: string = '';
  editingCommentId: string | null = null;
  editCommentContent: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private postService: PostService,
    private commentService: CommentService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });

    const postId = this.route.snapshot.paramMap.get('id');
    if (postId) {
      this.loadPost(postId);
      this.loadComments(postId);
    } else {
      this.router.navigate(['/dashboard']);
    }
  }

  loadPost(postId: string): void {
    this.isLoadingPost = true;
    this.postService.getPostById(postId).subscribe({
      next: (response) => {
        this.post = response.post;
        this.isLoadingPost = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading post:', error);
        this.isLoadingPost = false;
        this.router.navigate(['/dashboard']);
      }
    });
  }

  loadComments(postId: string): void {
    this.isLoadingComments = true;
    this.commentService.getCommentsByPost(postId).subscribe({
      next: (response) => {
        this.comments = response.comments;
        this.isLoadingComments = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading comments:', error);
        this.isLoadingComments = false;
        this.cdr.detectChanges();
      }
    });
  }

  addComment(): void {
    if (!this.currentUser) {
      this.commentError = 'Please login to add a comment';
      return;
    }

    if (!this.newComment.trim()) {
      this.commentError = 'Comment cannot be empty';
      return;
    }

    if (!this.post) return;

    this.commentError = '';
    this.commentSuccess = '';

    this.commentService.createComment(this.post._id, this.newComment.trim()).subscribe({
      next: (response) => {
        this.comments.unshift(response.comment);
        this.newComment = '';
        this.commentSuccess = 'Comment added successfully!';
        this.cdr.detectChanges();
        setTimeout(() => {
          this.commentSuccess = '';
          this.cdr.detectChanges();
        }, 3000);
      },
      error: (error) => {
        this.commentError = error.error?.message || 'Failed to add comment';
        this.cdr.detectChanges();
      }
    });
  }

  startEditComment(comment: Comment): void {
    this.editingCommentId = comment._id;
    this.editCommentContent = comment.content;
    this.commentError = '';
    this.commentSuccess = '';
  }

  cancelEdit(): void {
    this.editingCommentId = null;
    this.editCommentContent = '';
  }

  updateComment(): void {
    if (!this.editingCommentId || !this.editCommentContent.trim()) {
      return;
    }

    this.commentService.updateComment(this.editingCommentId, this.editCommentContent.trim()).subscribe({
      next: (response) => {
        const index = this.comments.findIndex(c => c._id === this.editingCommentId);
        if (index !== -1) {
          this.comments[index] = response.comment;
        }
        this.cancelEdit();
        this.commentSuccess = 'Comment updated successfully!';
        this.cdr.detectChanges();
        setTimeout(() => {
          this.commentSuccess = '';
          this.cdr.detectChanges();
        }, 3000);
      },
      error: (error) => {
        this.commentError = error.error?.message || 'Failed to update comment';
        this.cdr.detectChanges();
      }
    });
  }

  deleteComment(commentId: string): void {
    if (!confirm('Are you sure you want to delete this comment?')) {
      return;
    }

    this.commentService.deleteComment(commentId).subscribe({
      next: () => {
        this.comments = this.comments.filter(c => c._id !== commentId);
        this.commentSuccess = 'Comment deleted successfully!';
        this.cdr.detectChanges();
        setTimeout(() => {
          this.commentSuccess = '';
          this.cdr.detectChanges();
        }, 3000);
      },
      error: (error) => {
        this.commentError = error.error?.message || 'Failed to delete comment';
        this.cdr.detectChanges();
      }
    });
  }

  canEditComment(comment: Comment): boolean {
    return this.currentUser !== null && 
           (comment.author._id === this.currentUser.id || this.currentUser.role === 'admin');
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  getPostImageUrl(): string {
    if (!this.post) return '';
    if (this.post.image) {
      if (this.post.image.startsWith('http')) {
        return this.post.image;
      }
      return `http://localhost:3000${this.post.image}`;
    }
    return 'https://via.placeholder.com/800x400/2ecc71/ffffff?text=No+Image';
  }

  getAuthorAvatar(author: any): string {
    if (author?.avatar) {
      if (author.avatar.startsWith('http')) {
        return author.avatar;
      }
      return `http://localhost:3000${author.avatar}`;
    }
    const name = [author?.firstName, author?.lastName].filter(Boolean).join(' ') || author?.username || 'User';
    return `https://ui-avatars.com/api/?name=${name}&background=2ecc71&color=fff&size=50`;
  }

  getCommentAuthorName(author: any): string {
    const fullName = [author?.firstName, author?.lastName].filter(Boolean).join(' ');
    return fullName || author?.username || 'Anonymous';
  }
}
