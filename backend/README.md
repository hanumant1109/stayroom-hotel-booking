# STAYROOM Satara — Node.js Backend

Separate Node.js + Express + MySQL backend connected to the STAYROOM registration and login pages (`userlogin.html`, `stafflogin.html`, `adminlogin.html`, and the homepage auth modal).

## 1. Import SQL Schema into XAMPP (Manual Step)

1. Open **XAMPP Control Panel** and start **Apache** and **MySQL**.
2. Click **Admin** next to MySQL to open **phpMyAdmin** (`http://localhost/phpmyadmin`).
3. Go to the **Import** tab, select [`database/schema.sql`](database/schema.sql), and click **Import**.
   - This creates the `stayroom_db` database and the `users`, `rooms`, and `bookings` tables.

## 2. Configure Environment

Review [`backend/.env`](.env) (pre-configured for default XAMPP MySQL):

```env
PORT=5000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=stayroom_db
JWT_SECRET=stayroom_satara_dev_secret_change_me
JWT_EXPIRES_IN=7d
```

## 3. Install & Start the Backend Server

```powershell
cd backend
npm install
npm start
```

The API server runs at `http://localhost:5000`.

## API Endpoints

| Method | Endpoint             | Description                                     |
| ------ | -------------------- | ----------------------------------------------- |
| GET    | `/api/health`        | Checks server and MySQL connectivity            |
| POST   | `/api/auth/register` | Registers a new `user`, `staff`, or `admin`     |
| POST   | `/api/auth/login`    | Authenticates an existing account and returns JWT |
| GET    | `/api/auth/me`       | Fetches current authenticated user (Bearer JWT) |
