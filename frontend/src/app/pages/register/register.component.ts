import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastComponent } from '../toast/toast.component';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, ToastComponent],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  user = {
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  };

  showPassword = false;
  showConfirmPassword = false;
  isLoading = false;
  message = '';
  messageColor = 'green';
  toastMessage = '';
  toastType : 'success' | 'error' = 'success';

  constructor(private http: HttpClient, private router: Router) {}

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPassword() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  onRegister() {
    if (this.user.password !== this.user.confirmPassword) {
      this.message = 'Passwords do not match.';
      this.messageColor = 'red';
      return;
    }

    if (this.user.password.length < 6) {
      this.message = 'Password must be at least 6 characters.';
      this.messageColor = 'red';
      return;
    }

    this.isLoading = true;

    this.http.post<any>('http://localhost:5000/api/register', {
      name: this.user.name,
      email: this.user.email,
      password: this.user.password
    }).subscribe({
      next: (res) => {
        this.toastMessage = '✅ Registration Successful! ';
        this.toastType = 'success';
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 1500);
      },
      error: (err) => {
        this.toastMessage = err.error.message || 'Registration failed.';
        this.toastType = 'error';
        this.isLoading = false;
      }
    });
  }
}
