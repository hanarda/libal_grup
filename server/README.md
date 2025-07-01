# Libal Admin Panel Backend Server

This is the backend server for the Libal Admin Panel application.

## Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Configure environment variables:
   - Rename `.env.example` to `.env` (or create a new .env file)
   - Update the database credentials in the `.env` file

3. Start the server:
   ```
   npm start
   ```
   
   For development with auto-reload:
   ```
   npm run dev
   ```

## API Endpoints

### Customers

- `GET /api/customers`: Get all customers
- `GET /api/customers/:id`: Get a customer by ID

### Health Check

- `GET /api/health`: Check if the API is running
- `GET /api/test-db`: Test the database connection

## Database Configuration

The server connects to a Microsoft SQL Server database. Update the following environment variables in the `.env` file:

```
DB_SERVER=your_server_address
DB_USER=your_username
DB_PASSWORD=your_password
DB_DATABASE=your_database_name
PORT=5000
``` 