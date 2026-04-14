import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import QRCode from 'qrcode';
import jsPDF from 'jspdf';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-booking-success',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './booking-success.component.html',
  styleUrls: ['./booking-success.component.css']
})
export class BookingSuccessComponent {
  bookingId!: number;
  booking: any = null;
  qrCodeDataUrl: string = '';
  loading = true;

  constructor(private router: Router, private http: HttpClient) {
    const nav = this.router.getCurrentNavigation();
    this.bookingId = nav?.extras?.state?.['bookingId'];

    if (!this.bookingId) {
      alert('Booking ID missing');
      this.router.navigate(['/']);
      return;
    }

    this.fetchBookingDetails();
  }

  fetchBookingDetails() {
    this.http.get(`http://localhost:5000/api/bookings/${this.bookingId}`).subscribe({
      next: (data: any) => {
        this.booking = data;
        this.generateQRCode();
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load booking details', err);
        this.loading = false;
      }
    });
  }

  async generateQRCode() {
    const qrData = `Booking ID: ${this.booking.booking_id}, Movie: ${this.booking.movie_title}, Seats: ${this.booking.seat_numbers?.join(', ')}`;
    this.qrCodeDataUrl = await QRCode.toDataURL(qrData);
  }

  downloadPDF() {
    if (!this.booking) {
      alert('Booking details not available.');
      return;
    }

    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('🎟 Spot-Lite Movie Ticket', 20, 20);

    doc.setFontSize(12);
    doc.text(`Movie: ${this.booking.movie_title || 'N/A'}`, 20, 40);
    doc.text(`Cinema: ${this.booking.cinema_name || 'N/A'}`, 20, 50);
    doc.text(`Date: ${this.booking.show_date || 'N/A'}`, 20, 60);
    doc.text(`Time: ${this.booking.start_time || 'N/A'}`, 20, 70);
    doc.text(`Seats: ${this.booking.seat_numbers?.join(', ') || 'N/A'}`, 20, 80);
    doc.text(`Booking ID: ${this.booking.booking_id || 'N/A'}`, 20, 90);

    if (this.qrCodeDataUrl) {
      doc.addImage(this.qrCodeDataUrl, 'PNG', 140, 20, 50, 50);
    }
    doc.save('movie-ticket.pdf');
  }
}