import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private BASE_URL = 'http://localhost:5000/api/auth';

  constructor(private http: HttpClient) {}

  register(name: string, email: string, password: string, phone: string) {
    return this.http.post<any>(`${this.BASE_URL}/register`, {
      name,
      email,
      password,
      phone,
    }).pipe(
      map(res => {
        localStorage.setItem('token', res.token);
        localStorage.setItem('user', JSON.stringify(res.user));
        return res;
      })
    );
  }

  login(email: string, password: string) {
    return this.http.post<any>(`${this.BASE_URL}/login`, {
      email,
      password
    }).pipe(
      map(res => {
        localStorage.setItem('token', res.token);
        localStorage.setItem('user', JSON.stringify(res.user));
        return res;
      })
    );
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }
}