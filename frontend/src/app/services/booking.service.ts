import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private apiUrl = 'http://localhost:5000/api/bookings';

  constructor(private http: HttpClient) {}

  bookSeats(userId: number, showId: number, seatNumbers: string[]) {
    const payload = {
      userId,
      showId,
      seats: seatNumbers.length,
      seatNumbers: seatNumbers
    };

    return this.http.post(`${this.apiUrl}/bookings`, payload);
  }

  createBooking(data: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, data);
  }
}