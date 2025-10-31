import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Comment {
  _id: string;
  content: string;
  author: {
    _id: string;
    firstName?: string;
    lastName?: string;
    username: string;
    avatar?: string;
  };
  post: string;
  createdAt: string;
  updatedAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class CommentService {
  private apiUrl = 'http://localhost:3000/api/comments';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    });
  }

  // Admin: get all comments
  getAllComments(): Observable<{ message: string; count: number; comments: Comment[] }> {
    return this.http.get<{ message: string; count: number; comments: Comment[] }>(`${this.apiUrl}`, {
      headers: this.getHeaders()
    });
  }

  getCommentsByPost(postId: string): Observable<{ message: string; count: number; comments: Comment[] }> {
    return this.http.get<{ message: string; count: number; comments: Comment[] }>(`${this.apiUrl}/post/${postId}`);
  }

  createComment(postId: string, content: string): Observable<{ message: string; comment: Comment }> {
    return this.http.post<{ message: string; comment: Comment }>(
      `${this.apiUrl}/post/${postId}`,
      { content },
      { headers: this.getHeaders() }
    );
  }

  updateComment(commentId: string, content: string): Observable<{ message: string; comment: Comment }> {
    return this.http.put<{ message: string; comment: Comment }>(
      `${this.apiUrl}/${commentId}`,
      { content },
      { headers: this.getHeaders() }
    );
  }

  deleteComment(commentId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(
      `${this.apiUrl}/${commentId}`,
      { headers: this.getHeaders() }
    );
  }
}

