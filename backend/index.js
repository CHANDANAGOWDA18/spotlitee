const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const jwt = require('jsonwebtoken');

const pool = require('./db');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Routes
const authRoutes = require('./routes/authRoutes');
app.use('/api/', authRoutes);

app.get('/', (req, res) => {
  res.send('Spot-Lite API is running...');
});

// GET /api/movies - Fetch movies from PostgreSQL
app.get('/api/movies', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM movies ORDER BY id');
    res.json(result.rows);
  }catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch movies' });
  }
});

app.post('/api/bookings', async (req, res) => {
  const { userId, showId, seats, seatNumbers } = req.body;

  if (!userId || !showId || !seats || !seatNumbers || seatNumbers.length === 0) {
    return res.status(400).json({ message: 'Missing booking details' });
  }

  try {
    const client = await pool.connect();

    await client.query('BEGIN');

    const showResult = await client.query(
      'SELECT available_seats FROM shows WHERE id = $1 FOR UPDATE',
      [showId]
    );

    if (showResult.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Show not found' });
    }

    const availableSeats = showResult.rows[0].available_seats;

    if (availableSeats < seats) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Not enough seats available' });
    }

    const result = await client.query(
      `INSERT INTO bookings (user_id, show_id, seats, seat_numbers, booked_at)
       VALUES ($1, $2, $3, $4, NOW())
       RETURNING *`,
      [userId, showId, seats, seatNumbers]
    );

    await client.query(
      `UPDATE shows SET available_seats = available_seats - $1 WHERE id = $2`,
      [seats, showId]
    );

    await client.query('COMMIT');
    client.release();

    res.status(201).json({ message: 'Booking confirmed', booking: result.rows[0] });
  } catch (err) {
    console.error('Booking failed:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/cities', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM cities');
    res.json(result.rows);
  }catch (err) {
    res.status(500).json({ error: 'Failed to fetch cities' });
  }
});

app.get('/api/movies', async (req, res) => {
  const { city } = req.query;
  try {
    const result = await pool.query(
      `SELECT DISTINCT m.*
       FROM movies m
       JOIN movie_cinemas mc ON m.id = mc.movie_id
       JOIN cinemas c ON mc.cinema_id = c.id
       WHERE c.location ILIKE $1`,
      [`%${city}%`]
    );
    res.json(result.rows);
  }catch (err) {
    res.status(500).json({ error: 'Failed to fetch movies for city' });
  }
});

app.get('/api/cinemas', async (req, res) => {
  const { movieId } = req.query;
  try {
    const result = await pool.query(
      `SELECT c.*
       FROM cinemas c
       JOIN movie_cinemas mc ON c.id = mc.cinema_id
       WHERE mc.movie_id = $1`,
      [movieId]
    );
    res.json(result.rows);
  }catch (err) {
    res.status(500).json({ error: 'Failed to fetch cinemas' });
  }
});

app.get('/api/booked-seats', async (req, res) => {
  const { showId } = req.query;

  if (!showId) {
    return res.status(400).json({ message: 'Missing showId' });
  }

  try {
    const result = await pool.query(
      'SELECT seat_numbers FROM bookings WHERE show_id = $1 AND seat_numbers IS NOT NULL',
      [showId]
    );

    const bookedSeats = result.rows
      .map(row => row.seat_numbers)
      .flat(); // Flattens the array of arrays

    res.json(bookedSeats); // Example: ["A1", "B2", "C3"]
  } catch (err) {
    console.error('Error fetching booked seats:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/shows', async (req, res) => {
  const { movieId, cinemaId } = req.query;
  try {
    const result = await pool.query(
      `SELECT s.*
       FROM shows s
       JOIN screens sc ON s.screen_id = sc.id
       WHERE s.movie_id = $1 AND sc.cinema_id = $2`,
      [movieId, cinemaId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch shows' });
  }
});

app.get('/api/shows/:movieId', async (req, res) => {
  const movieId = req.params.movieId;

  try {
    const result = await pool.query(`
      SELECT 
        s.id AS show_id,
        s.show_date,
        s.start_time,
        c.name AS cinema_name,
        c.location AS cinema_location
      FROM shows s
      JOIN screens sc ON s.screen_id = sc.id
      JOIN cinemas c ON sc.cinema_id = c.id
      WHERE s.movie_id = $1
    `, [movieId]);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching shows:', error);
    res.status(500).json({ message: 'Error fetching shows' });
  }
});

app.get('/api/users/:userId/bookings', async (req, res) => {
  const { userId } = req.params;

  try {
    const result = await pool.query(`
      SELECT 
        b.id AS booking_id,
        b.seats,
        b.seat_numbers,
        b.booked_at,
        s.id AS show_id,
        s.show_date,
        s.start_time,
        m.title AS movie_title,
        c.name AS cinema_name,
        p.status AS payment_status,
        p.payment_method,
        p.amount,
        p.paid_at
      FROM bookings b
      JOIN shows s ON b.show_id = s.id
      JOIN movies m ON s.movie_id = m.id
      JOIN screens sc ON s.screen_id = sc.id
      JOIN cinemas c ON sc.cinema_id = c.id
      LEFT JOIN payments p ON b.id = p.booking_id
      WHERE b.user_id = $1
      ORDER BY b.booked_at DESC
    `, [userId]);

    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching bookings:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/shows/:id', async (req, res) => {
  const showId = parseInt(req.params.id);

  try {
    const result = await pool.query(
      `
      SELECT 
        s.id AS show_id,
        s.show_date,
        s.start_time,
        s.available_seats,
        m.title AS movie_title,
        c.name AS cinema_name,
        c.location AS cinema_location,
        sc.screen_name
      FROM shows s
      JOIN movies m ON s.movie_id = m.id
      JOIN screens sc ON s.screen_id = sc.id
      JOIN cinemas c ON sc.cinema_id = c.id
      WHERE s.id = $1
      `,
      [showId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Show not found' });
    }

    res.json(result.rows[0]); // Send the full show object
  } catch (err) {
    console.error('Error fetching shows:', err);
    res.status(500).json({ message: 'Error fetching shows' });
  }
});

app.delete('/api/bookings/:bookingId', async (req, res) => {
  const { bookingId } = req.params;

  try {
    await pool.query('DELETE FROM bookings WHERE id = $1', [bookingId]);
    res.json({ message: 'Booking cancelled' });
  } catch (err) {
    console.error('Error cancelling booking:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/payments', async (req, res) => {
  try {
    const { bookingId, amount, paymentMethod, status } = req.body;

    if (!bookingId || !amount || !paymentMethod || !status) {
      return res.status(400).json({ message: 'Missing payment details' });
    }

    await pool.query(
      `INSERT INTO payments (booking_id, amount, payment_method, status, paid_at)
       VALUES ($1, $2, $3, $4, NOW())`,
      [bookingId, amount, paymentMethod, status]
    );

    res.status(201).json({ message: 'Payment recorded' });
  } catch (error) {
    console.error('Error inserting payment:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/bookings/:id', async (req, res) => {
  const bookingId = req.params.id;

  try {
    const query = `
      SELECT 
        b.id AS booking_id,
        b.seats,
        b.seat_numbers AS seat_numbers,
        b.booked_at,
        m.title AS movie_title,
        c.name AS cinema_name,
        s.show_date,
        s.start_time,
        p.amount,
        p.payment_method,
        p.status,
        p.paid_at
      FROM bookings b
      JOIN shows s ON b.show_id = s.id
      JOIN movies m ON s.movie_id = m.id
      JOIN screens sc ON s.screen_id = sc.id
      JOIN cinemas c ON sc.cinema_id = c.id
      LEFT JOIN payments p ON p.booking_id = b.id
      WHERE b.id = $1
    `;
    const result = await pool.query(query, [bookingId]);
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error fetching booking by ID:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/shows/:id/seats', async (req, res) => {
  const showId = req.params.id;
  try {
    const result = await pool.query('SELECT available_seats FROM shows WHERE id = $1', [showId]);
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error fetching seats:', err);
    res.status(500).json({ message: 'Server error' });
  }
});


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});