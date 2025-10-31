import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Tag {
  _id: string;
  name: string;
  slug: string;
  description: string;
  postCount: number;
  createdAt: string;
  updatedAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class TagService {
  private apiUrl = 'http://localhost:3000/api/tags';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  getAllTags(): Observable<Tag[]> {
    const token = localStorage.getItem('token');
    const options = token ? { headers: this.getHeaders() } : {};
    return this.http.get<Tag[]>(this.apiUrl, options);
  }

  getTagById(id: string): Observable<Tag> {
    const token = localStorage.getItem('token');
    const options = token ? { headers: this.getHeaders() } : {};
    return this.http.get<Tag>(`${this.apiUrl}/${id}`, options);
  }

  createTag(name: string, description: string = ''): Observable<any> {
    return this.http.post(
      this.apiUrl,
      { name, description },
      { headers: this.getHeaders() }
    );
  }

  updateTag(id: string, name: string, description: string): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/${id}`,
      { name, description },
      { headers: this.getHeaders() }
    );
  }

  deleteTag(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
  }
}
