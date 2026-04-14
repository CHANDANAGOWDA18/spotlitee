import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastComponent } from '../toast/toast.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports:[CommonModule, FormsModule, RouterModule, ToastComponent],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  user = {
    email: '',
    password: ''
  };

  showPassword = false;
  isLoading = false;
  message = '';
  messageColor = 'green';
  toastMessage = '';
  toastType : 'success' | 'error' = 'success';

  constructor(private http: HttpClient, private router: Router) {}

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  onLogin() {
    if (!this.user.email || !this.user.password) {
      this.message = 'Both fields are required.';
      this.messageColor = 'red';
      return;
    }

    this.isLoading = true;

    this.http.post<any>('http://localhost:5000/api/login', this.user).subscribe({
      next: (res) => {
        localStorage.setItem('token', res.token); // Save JWT token
        localStorage.setItem('userId', res.userId);
        this.toastMessage = '✅ Login successful! Redirecting...';
        this.toastType = 'success';
        setTimeout(() => {
          this.router.navigate(['/home']);
        }, 1000);
      },
      error: (err) => {
        this.toastMessage = err.error.message || 'Invalid credentials.';
        this.toastType = 'error';
        this.isLoading = false;
      }
    });
  }
}