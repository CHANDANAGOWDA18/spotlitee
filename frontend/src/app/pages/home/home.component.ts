import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NavbarComponent } from '../navbar/navbar.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NavbarComponent],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {
  http = inject(HttpClient);
  router = inject(Router);

  cities: any[] = [];
  selectedCity: string = '';
  movies: any[] = [];
  selectedMovie: any = null;
  cinemas: any[] = [];
  selectedCinema: any = null;
  shows: any[] = [];
  showId: any;
  selectedSeats: any;
  // searchTerm: string = '';
  // searchResults: any[] = [];
  // searchHistory: string[] = [];
  // notFound: boolean = false;

  // // Triggered on each keystroke
  // onSearchChange() {
  //   if (!this.searchTerm.trim()) {
  //     this.searchResults = [];
  //     this.notFound = false;
  //     return;
  //   }

  //   const term = this.searchTerm.toLowerCase();
  //   this.searchResults = this.movies.filter(movie =>
  //     movie.title.toLowerCase().includes(term)
  //   );

  //   this.notFound = this.searchResults.length === 0;
  // }

  // // Triggered when user selects a movie
  // selectMovie(movie: any) {
  //   this.selectedMovie = movie;

  //   // Save to search history if not already present
  //   if (!this.searchHistory.includes(movie.title)) {
  //     this.searchHistory.unshift(movie.title);
  //     if (this.searchHistory.length > 5) {
  //       this.searchHistory.pop();
  //     }
  //   }

  //   // Clear search results
  //   this.searchResults = [];
  //   this.searchTerm = '';
  // }

  // // Remove from history
  // removeFromHistory(title: string) {
  //   this.searchHistory = this.searchHistory.filter(item => item !== title);
  // } 

  ngOnInit() {
    const nav = this.router.getCurrentNavigation();
    if (nav?.extras.state) {
      this.showId = nav.extras.state['showId'];
    }

    const storedSeats = localStorage.getItem('selectedSeats');
    if (storedSeats) {
      this.selectedSeats = JSON.parse(storedSeats);
    }

    this.loadCities();
  }

  loadCities() {
    this.http.get<any[]>('http://localhost:5000/api/cities').subscribe(res => {
      this.cities = res;
    });
  }

  onCityChange() {
    this.http.get<any[]>(`http://localhost:5000/api/movies?city=${this.selectedCity}`).subscribe(res => {
      this.movies = res;
      this.selectedMovie = null;
      this.cinemas = [];
      this.shows = [];
    });
  }

  onMovieSelect(movie: any) {
    this.selectedMovie = movie;
    this.http.get<any[]>(`http://localhost:5000/api/cinemas?movieId=${movie.id}`).subscribe(res => {
      this.cinemas = res;
      this.shows = [];
    });
  }

  onCinemaSelect(cinema: any) {
    this.selectedCinema = cinema;
    this.http.get<any[]>(`http://localhost:5000/api/shows?movieId=${this.selectedMovie.id}&cinemaId=${cinema.id}`).subscribe(res => {
      this.shows = res;
    });
  }

  goToBooking(showId: number) {
    this.router.navigate(['/booking'], { queryParams: { showId: showId } });
  }


}