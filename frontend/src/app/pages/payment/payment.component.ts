import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './payment.component.html',
  styleUrls: ['./payment.component.css']
})
export class PaymentComponent {
  showId!: number;
  userId!: number;
  seatNumbers: string[] = [];
  seats: number = 0;
  totalAmount: number = 0;
  paymentMethod: string = '';
  pricePerSeat: number = 200;

  constructor(private http: HttpClient, private router: Router) {
    const state = history.state;

    this.showId = state.showId;
    this.userId = parseInt(localStorage.getItem('userId') || '');
    this.seatNumbers = state.seatNumbers || [];
    this.seats = this.seatNumbers.length;
    this.totalAmount = this.seats * this.pricePerSeat;

    if (!this.userId || !this.showId || this.seats === 0) {
      alert('Invalid payment data. Please try again.');
      this.router.navigate(['/']);
    }
  }

  confirmPayment() {
    if (!this.paymentMethod) {
      alert('Please select a payment method');
      return;
    }

    const bookingPayload = {
      userId: this.userId,
      showId: this.showId,
      seats: this.seats,
      seatNumbers: this.seatNumbers
    };

    this.http.post('http://localhost:5000/api/bookings', bookingPayload).subscribe({
      next: (res: any) => {
        const bookingId = res.booking.id;

        const paymentPayload = {
          bookingId,
          amount: this.totalAmount,
          paymentMethod: this.paymentMethod,
          status: 'Paid'
        };

        this.http.post('http://localhost:5000/api/payments', paymentPayload).subscribe({
          next: () => {
            alert('✅ Payment successful. Booking confirmed!');
            this.router.navigate(['/booking-success'], { state: { bookingId } });
          },
          error: (err) => {
            console.error('Payment failed:', err);
            alert('❌ Payment failed. Please try again.');
          }
        });
      },
      error: (err) => {
        console.error('Booking failed:', err);
        alert('❌ Booking failed. Please try again.');
      }
      
    });
  }
}