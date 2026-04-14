import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './booking.component.html',
  styleUrls: ['./booking.component.css']
})
export class BookingComponent {
  showId!: number;
  selectedSeats: string[] = [];
  totalRows = 10;
  totalCols = 10;
  bookedSeats: string[] = []; // Simulated from backend
  loading = true;
  userId: any;
  paymentMethod: string = '';
  pricePerSeat: number = 200;

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private router: Router
  ) {
    this.route.queryParams.subscribe(params => {
      this.showId = +params['showId'];
      console.log("Fetched Show ID:", this.showId);
      if (this.showId) {
        this.fetchBookedSeats();
      }
    });
  }

  fetchBookedSeats() {
    this.loading = true;
    this.http.get<string[]>(`http://localhost:5000/api/booked-seats?showId=${this.showId}`)
    .subscribe({
      next: (data) => {
        this.bookedSeats = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to fetch booked seats:', err);
        this.loading = false;
      }
    });
  }

  toggleSeat(seat: string) {
    if (this.bookedSeats.includes(seat)) return;
    const index = this.selectedSeats.indexOf(seat);
    if (index > -1) {
      this.selectedSeats.splice(index, 1);
    } else {
      this.selectedSeats.push(seat);
    }
  }

  isSelected(seat: string): boolean {
    return this.selectedSeats.includes(seat);
  }

  isBooked(seat: string): boolean {
    return this.bookedSeats.includes(seat);
  }

  goToPayment() {
    if (this.selectedSeats.length === 0) {
      alert('Please select at least one seat before proceeding.');
      return;
    }

    this.router.navigate(['/payment'], {
      state: {
        showId: this.showId,
        seatNumbers: this.selectedSeats
      }
    });
  }

  getSeatLabel(row: number, col: number): string {
    const rowLetter = String.fromCharCode(65 + row); // A, B, C...
    return rowLetter + (col + 1);
  }
}