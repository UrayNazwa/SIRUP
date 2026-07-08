import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap, map, catchError, of, Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { LoginPayload, LoginResponse } from '../models/app.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private readonly API_URL = `${environment.apiUrl}/auth`;
  private readonly TOKEN_KEY = 'sirup_token';

  isAuthenticated = signal<boolean>(!!localStorage.getItem(this.TOKEN_KEY));

  login(payload: LoginPayload): Observable<boolean> {
    return this.http.post<LoginResponse>(`${this.API_URL}/login`, payload).pipe(
      tap((response) => {
        localStorage.setItem(this.TOKEN_KEY, response.access_token);
        this.isAuthenticated.set(true);
      }),
      map(() => true),
      catchError(() => of(false))
    );
  }

  logout() {
    localStorage.removeItem(this.TOKEN_KEY);
    this.isAuthenticated.set(false);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }
}
