import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { jwtDecode } from 'jwt-decode';

interface TokenPayload {
  id: number;
  email: string;
  role: 'admin' | 'client';
  exp: number;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private API = 'http://localhost:3000/api/auth';
  private roleSubject = new BehaviorSubject<string | null>(this.getRole());
  role$ = this.roleSubject.asObservable();

  constructor(private http: HttpClient) {}

  private authHeaders(): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${this.getToken()}` });
  }

  login(email: string, password: string): Observable<{ token: string }> {
    return this.http.post<{ token: string }>(`${this.API}/login`, { email, password }).pipe(
      tap(res => {
        localStorage.setItem('token', res.token);
        const payload = jwtDecode<TokenPayload>(res.token);
        localStorage.setItem('role', payload.role);
        this.roleSubject.next(payload.role);
      })
    );
  }

  register(data: { nome: string; cognome: string; email: string; password: string }): Observable<any> {
    return this.http.post(`${this.API}/register`, data);
  }

  getProfile(): Observable<any> {
    return this.http.get(`${this.API}/profile`, { headers: this.authHeaders() });
  }

  updateProfile(data: {
    nome?: string;
    cognome?: string;
    email?: string;
    password?: string;
    nuovaPassword?: string;
  }): Observable<any> {
    return this.http.put(`${this.API}/profile`, data, { headers: this.authHeaders() });
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    this.roleSubject.next(null);
  }

  getToken(): string | null  { return localStorage.getItem('token'); }
  getRole(): string | null   { return localStorage.getItem('role'); }
  isLoggedIn(): boolean      { return !!this.getToken(); }
  isAdmin(): boolean         { return this.getRole() === 'admin'; }
}