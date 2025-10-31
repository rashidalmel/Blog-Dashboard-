import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Post {
  _id: string;
  title: string;
  content: string;
  author: {
    _id: string;
    username: string;
    email: string;
    avatar?: string;
  };
  tags: Array<{
    _id: string;
    name: string;
    slug: string;
  }>;
  image?: string;
  slug: string;
  published: boolean;
  views: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePostData {
  title: string;
  content: string;
  tags?: string[];
  published?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class PostService {
  private apiUrl = 'http://localhost:3000/api/posts';

  constructor(private http: HttpClient) { }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  getAllPosts(params?: { tag?: string; author?: string; published?: boolean }): Observable<{ message: string; count: number; posts: Post[] }> {
    let url = this.apiUrl;
    const queryParams: string[] = [];

    if (params) {
      if (params.tag) queryParams.push(`tag=${params.tag}`);
      if (params.author) queryParams.push(`author=${params.author}`);
      if (params.published !== undefined) queryParams.push(`published=${params.published}`);
    }

    if (queryParams.length > 0) {
      url += '?' + queryParams.join('&');
    }

    return this.http.get<{ message: string; count: number; posts: Post[] }>(url);
  }

  getPostById(id: string): Observable<{ message: string; post: Post }> {
    return this.http.get<{ message: string; post: Post }>(`${this.apiUrl}/${id}`);
  }

  getMyPosts(): Observable<{ message: string; count: number; posts: Post[] }> {
    return this.http.get<{ message: string; count: number; posts: Post[] }>(
      `${this.apiUrl}/user/my-posts`,
      { headers: this.getHeaders() }
    );
  }

  createPost(postData: CreatePostData, image?: File): Observable<{ message: string; post: Post }> {
    const formData = new FormData();
    formData.append('title', postData.title);
    formData.append('content', postData.content);
    
    if (postData.tags && postData.tags.length > 0) {
      postData.tags.forEach(tag => {
        formData.append('tags[]', tag);
      });
    }
    
    if (postData.published !== undefined) {
      formData.append('published', String(postData.published));
    }
    
    if (image) {
      formData.append('image', image);
    }

    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    return this.http.post<{ message: string; post: Post }>(
      this.apiUrl,
      formData,
      { headers }
    );
  }

  updatePost(id: string, postData: Partial<CreatePostData>, image?: File): Observable<{ message: string; post: Post }> {
    const formData = new FormData();
    
    if (postData.title) formData.append('title', postData.title);
    if (postData.content) formData.append('content', postData.content);
    
    if (postData.tags && postData.tags.length > 0) {
      postData.tags.forEach(tag => {
        formData.append('tags[]', tag);
      });
    }
    
    if (postData.published !== undefined) {
      formData.append('published', String(postData.published));
    }
    
    if (image) {
      formData.append('image', image);
    }

    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    return this.http.put<{ message: string; post: Post }>(
      `${this.apiUrl}/${id}`,
      formData,
      { headers }
    );
  }

  deletePost(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(
      `${this.apiUrl}/${id}`,
      { headers: this.getHeaders() }
    );
  }
}

