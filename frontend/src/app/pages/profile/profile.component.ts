import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profile.component.html'
})
export class ProfileComponent {
  http = inject(HttpClient);
  router = inject(Router);

  bookings: any[] = [];

  ngOnInit() {
    this.loadBookings();
  }

  loadBookings() {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      alert('Please log in.');
      this.router.navigate(['/login']);
      return;
    }

    this.http.get<any[]>(`http://localhost:5000/api/users/${userId}/bookings`)
    .subscribe({
      next: (res) => {
        this.bookings = res;
      },
      error: (err) => {
        alert('Failed to load bookings');
        console.error(err);
      }
    });
  }
  

  cancelBooking(bookingId: number) {
    if (!confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    this.http.delete(`http://localhost:5000/api/bookings/${bookingId}`)
      .subscribe({
        next: () => {
          alert('Booking cancelled');
          this.loadBookings();
        },
        error: (err) => {
          alert('Failed to cancel booking');
          console.error(err);
        }
      });
  }
}
