import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { signal } from '@angular/core';

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = 'http://localhost:3000/api/auth';
  private tokenKey = 'jwt_token';

  usuarioActual = signal<Usuario | null>(this.cargarUsuarioDesdeToken());

  constructor(private http: HttpClient, private router: Router) {}

  login(email: string, password: string): Observable<{ token: string; usuario: Usuario }> {
    return this.http.post<{ token: string; usuario: Usuario }>(`${this.apiUrl}/login`, { email, password }).pipe(
      tap(res => {
        localStorage.setItem(this.tokenKey, res.token);
        this.usuarioActual.set(res.usuario);
      })
    );
  }

  registro(nombre: string, email: string, password: string): Observable<{ token: string; usuario: Usuario }> {
    return this.http.post<{ token: string; usuario: Usuario }>(`${this.apiUrl}/registro`, { nombre, email, password }).pipe(
      tap(res => {
        localStorage.setItem(this.tokenKey, res.token);
        this.usuarioActual.set(res.usuario);
      })
    );
  }

  isAdmin(): boolean {
    return this.usuarioActual()?.rol === 'admin';
  }

  logout(): void {
    this.http.post(`${this.apiUrl}/logout`, {}).subscribe({
      complete: () => this.limpiarSesion(),
      error: () => this.limpiarSesion()
    });
  }

  private limpiarSesion(): void {
    localStorage.removeItem(this.tokenKey);
    this.usuarioActual.set(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  private cargarUsuarioDesdeToken(): Usuario | null {
    const token = localStorage.getItem(this.tokenKey);
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      // Si el token expiró, limpiar
      if (payload.exp * 1000 < Date.now()) {
        localStorage.removeItem(this.tokenKey);
        return null;
      }
      return { id: payload.id, nombre: payload.nombre || '', email: payload.email, rol: payload.rol };
    } catch {
      return null;
    }
  }
}
