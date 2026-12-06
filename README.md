# Authenticated Blog API — MVC Structure

A REST API built with Node.js, Express and MongoDB. It supports user registration, login, JWT authentication, and article ownership.

## MVC project structure

- `models/` — MongoDB schemas and data models.
- `views/` — Not required for this API because it returns JSON rather than rendering HTML pages.
- `controllers/` — Request handling and application logic.
- `routes/` — Maps API endpoints to controller functions.
- `middleware/` — Authentication, validation and request handling middleware.
- `config/` — Environment configuration and validation.
- `server.js` — Application entry point and database connection.

## Setup

1. Install Node.js (LTS).
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Put your MongoDB connection string and a long private JWT secret in `.env`.
5. Run `npm run dev` during development or `npm start` in production.

## Environment variables

- `PORT` — Optional port; the hosting platform may provide it.
- `MONGO_URI` — MongoDB connection string (required).
- `JWT_SECRET` — Private secret used to sign JWTs (required).
- `JWT_EXPIRES_IN` — Token lifetime; defaults to `1d`.

The application checks required environment variables in `config/env.js` before starting. Never commit `.env` to GitHub.

## Authentication endpoints

### POST `/auth/signup`

JSON body:
```json
{
  "name": "Your Name",
  "email": "you@example.com",
  "password": "at-least-8-characters"
}
```

### POST `/auth/login`

JSON body:
```json
{
  "email": "you@example.com",
  "password": "your-password"
}
```

Both endpoints return a JWT. Use it for article endpoints in the request header:
`Authorization: Bearer YOUR_TOKEN`

## Article endpoints

All article endpoints require a valid token.

- GET `/api/articles` — list articles.
- GET `/api/articles/search?q=keyword` — search articles.
- GET `/api/articles/:id` — retrieve one article.
- POST `/api/articles` — create an article.
- PUT `/api/articles/:id` — update your own article.
- DELETE `/api/articles/:id` — delete your own article.

Article creation body:
```json
{
  "title": "Example title",
  "content": "At least ten characters of content",
  "category": "Technology",
  "tags": ["node", "express"]
}
```

The API assigns the authenticated user's name and ID as the author. A user cannot edit or delete another user's article.

## Render deployment

- Build command: `npm install`
- Start command: `npm start`
- Add `MONGO_URI`, `JWT_SECRET`, and optionally `JWT_EXPIRES_IN` in Render Environment settings.
- Do not upload `.env` to GitHub.
