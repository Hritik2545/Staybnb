# Staybnb – Airbnb Clone

A full-stack property rental web application inspired by Airbnb. Staybnb allows users to explore properties, view property details, make bookings, save favourite properties, and manage property listings as hosts.

## Project Overview

Staybnb is designed to provide a simple and responsive platform for discovering and booking accommodation online.

The application includes a React frontend, a Node.js and Express backend, and a PostgreSQL database.

## Features
## Project Screenshots

### 1. Homepage
![Homepage](screenshots/HOMEPAGE.png)

### 2. Login Page
![Login Page](screenshots/LOGIN.png)

### 3. Registration Page
![Registration Page](screenshots/REGISTER.png)

### Property Details Page

**Property Details – Image 1**

![Property Details 1](screenshots/PD1.png)

**Property Details – Image 2**

![Property Details 2](screenshots/PD2.png)

**Property Details – Image 3**

![Property Details 3](screenshots/PD3.png)

**Property Details – Image 4**

![Property Details 4](screenshots/PD4.png)

### 5. Booking Confirmation
![Booking Confirmation](screenshots/BookinGC.png)

### 6. My Bookings
![My Bookings](screenshots/BOOKINGS.png)

### 7. Host Dashboard
![Host Dashboard](screenshots/HOSTDASHBOARD.png)

### 8. My Favorites
![My Favorites](screenshots/FAVORITES.png)


### User Features
- User registration and login
- Secure authentication using JWT
- Browse available properties
- View detailed property information and images
- Search properties by destination
- Filter properties by price and rating
- Add and remove favourite properties
- Book properties
- View personal bookings

### Host Features
- Host dashboard
- Add new property listings
- Upload property images
- View listed properties
- Delete property listings

### Additional Features
- Responsive design for mobile, tablet, and desktop
- Interactive maps using Leaflet
- Property reviews
- Booking confirmation
- PostgreSQL database integration

## Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| JavaScript | Application logic |
| HTML5 | Page structure |
| CSS3 | Styling and responsive design |
| Node.js | Backend runtime |
| Express.js | Backend API |
| PostgreSQL | Database |
| Sequelize | ORM |
| JWT | Authentication |
| React Router | Navigation |
| React Leaflet | Interactive maps |
| Git and GitHub | Version control |
| Vercel | Frontend deployment |
| Render | Backend deployment |
| Neon | Hosted PostgreSQL database |

## Project Structure

```text
Staybnb/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── api.js
│   │   └── main.jsx
│   └── package.json
│
├── backend/
│   ├── config/
│   ├── Controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate into the project:

```bash
cd Staybnb
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Configure the required environment variables in your backend `.env` file according to your database and server configuration.

Example:

```env
PORT=8000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm run dev
```

### 3. Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local frontend URL displayed in your terminal.

## Database

Staybnb uses PostgreSQL as its relational database.

Sequelize ORM is used to manage database models and operations.

The database stores application information such as:

- User accounts
- Property listings
- Property images
- Bookings
- Favourites
- Reviews

## API Overview

The backend provides REST API endpoints for:

- User registration and login
- User profile management
- Fetching property listings
- Fetching individual property details
- Creating and deleting property listings
- Managing favourites
- Creating and viewing bookings
- Managing property reviews

The frontend communicates with the backend through API functions defined in `frontend/src/api.js`.

## Deployment

The application is deployed using:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** Neon PostgreSQL

Live Project: https://staybnb-liart.vercel.app

Backend: https://staybnb-cg0s.onrender.com

## Future Enhancements

- Online payment integration
- Advanced property search
- Host property editing
- Improved booking calendar
- Email notifications
- Admin dashboard

## Author

Developed as a full-stack web development project.

## License

This project is developed for educational purposes.
