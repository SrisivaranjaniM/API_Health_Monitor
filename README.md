# API Health Monitor

A MERN stack application to monitor API endpoint availability, response time, and HTTP status.

## Features
- Create, edit, and delete API monitors
- Manual and automatic health checks
- Track UP and DOWN status
- Monitor response time and HTTP status codes
- View monitoring history
- Activate and pause monitors
- Dashboard statistics

## Tech Stack
- Frontend: React, Vite, CSS
- Backend: Node.js, Express.js
- Database: MongoDB, Mongoose
- Scheduler: node-cron

## Run Backend
cd server
npm install
npm run dev

Configure server/.env using server/.env.example.

## Run Frontend
cd api-health-monitor/client
npm install
npm run dev

Frontend: http://localhost:5173
Backend: http://localhost:5000

## API Endpoints
| Method | Endpoint |
|---|---|
| GET | /api/health |
| GET | /api/monitors |
| POST | /api/monitors |
| GET | /api/monitors/:id |
| PUT | /api/monitors/:id |
| DELETE | /api/monitors/:id |
| POST | /api/monitors/:id/check |
| GET | /api/monitors/:id/history |

## Security
Helmet, rate limiting, request size limits, URL validation, and disabled redirects.
