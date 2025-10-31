import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';

export interface User {
  id: string;
  firstName?: string;
  lastName?: string;
  username: string;
  email: string;
  role: string;
  avatar?: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:3000/api/auth';
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    // Check if user is logged in on service initialization
    this.checkAuthStatus();
  }

  private getHeaders(): HttpHeaders {
    const token = this.getToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    });
  }

  private getToken(): string | null {
    return localStorage.getItem('token');
  }

  private setToken(token: string): void {
    localStorage.setItem('token', token);
  }

  private removeToken(): void {
    localStorage.removeItem('token');
  }

  register(username: string, email: string, password: string, firstName?: string, lastName?: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, {
      firstName,
      lastName,
      username,
      email,
      password
    }).pipe(
      tap(response => {
        this.setToken(response.token);
        this.currentUserSubject.next(response.user);
      })
    );
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, {
      email,
      password
    }).pipe(
      tap(response => {
        this.setToken(response.token);
        this.currentUserSubject.next(response.user);
      })
    );
  }

  logout(): void {
    this.removeToken();
    this.currentUserSubject.next(null);
  }

  getCurrentUser(): Observable<{ user: User }> {
    return this.http.get<{ user: User }>(`${this.apiUrl}/me`, {
      headers: this.getHeaders()
    });
  }

  private checkAuthStatus(): void {
    const token = this.getToken();
    if (token) {
      this.getCurrentUser().subscribe({
        next: (response) => {
          this.currentUserSubject.next(response.user);
        },
        error: () => {
          this.logout();
        }
      });
    }
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  getCurrentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  getUserRole(): string | null {
    const user = this.currentUserSubject.value;
    return user ? user.role : null;
  }

  isAdmin(): boolean {
    const user = this.currentUserSubject.value;
    return user?.role === 'admin';
  }

  getAllUsers(): Observable<{ message: string; count: number; users: User[] }> {
    return this.http.get<{ message: string; count: number; users: User[] }>(`${this.apiUrl}/users`, {
      headers: this.getHeaders()
    });
  }

  adminCreateUser(data: { firstName?: string; lastName?: string; username: string; email: string; password: string; role?: string }): Observable<{ message: string; user: User }> {
    return this.http.post<{ message: string; user: User }>(`${this.apiUrl}/users`, data, {
      headers: this.getHeaders()
    });
  }

  adminUpdateUser(id: string, data: Partial<Pick<User, 'firstName' | 'lastName' | 'username' | 'email' | 'role'>>): Observable<{ message: string; user: User }> {
    return this.http.put<{ message: string; user: User }>(`${this.apiUrl}/users/${id}`, data, {
      headers: this.getHeaders()
    });
  }

  adminDeleteUser(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/users/${id}`, {
      headers: this.getHeaders()
    });
  }

  updateAvatar(file: File): Observable<{ message: string; avatar: string }> {
    const formData = new FormData();
    formData.append('avatar', file);
    
    const token = this.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    return this.http.post<{ message: string; avatar: string }>(`${this.apiUrl}/avatar`, formData, {
      headers: headers
    }).pipe(
      tap(response => {
        // Update current user with new avatar
        const currentUser = this.currentUserSubject.value;
        if (currentUser) {
          currentUser.avatar = response.avatar;
          this.currentUserSubject.next(currentUser);
        }
      })
    );
  }

  updateProfile(data: Partial<Pick<User, 'firstName' | 'lastName' | 'username' | 'email'>>): Observable<{ message: string; user: User }> {
    return this.http.put<{ message: string; user: User }>(`${this.apiUrl}/me`, data, {
      headers: this.getHeaders()
    }).pipe(
      tap(response => {
        // Update current user with response
        this.currentUserSubject.next(response.user);
      })
    );
  }
}
