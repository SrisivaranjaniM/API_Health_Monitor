# API Health Monitor

A MERN stack application to monitor API endpoint availability, response time, and HTTP status.

## Features

* Create, edit, and delete API monitors
* Manual and automatic health checks
* Track UP and DOWN status
* Monitor response time and HTTP status codes
* View monitoring history
* Activate and pause monitors
* Dashboard statistics

## Tech Stack

* Frontend: React, Vite, CSS
* Backend: Node.js, Express.js
* Database: MongoDB, Mongoose
* Scheduler: node-cron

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

|Method|Endpoint|
|-|-|
|GET|/api/health|
|GET|/api/monitors|
|POST|/api/monitors|
|GET|/api/monitors/:id|
|PUT|/api/monitors/:id|
|DELETE|/api/monitors/:id|
|POST|/api/monitors/:id/check|
|GET|/api/monitors/:id/history|

## Security

Helmet, rate limiting, request size limits, URL validation, and disabled redirects.

## AI-Assisted Development – Code0



Code0 (VS Code extension) was used as a development assistant. Its suggestions were reviewed and independently verified before being accepted.



### Activity 1: Project Architecture and Security Review



- **Task:** Reviewed the MERN application architecture, frontend, backend, MongoDB models, API routes, and automatic monitoring scheduler.

- **How Code0 helped:** Explained the project structure and identified potential bugs, performance concerns, and security risks.

- **Independent verification:** Checked the project files and used `git status` to confirm that the review did not modify any files.

- **Outcome:** Gained a clearer understanding of the architecture and identified areas for improvement.



### Activity 2: Frontend API Configuration



- **Task:** Replaced the hardcoded backend API URL with the Vite environment variable `VITE_API_URL`.

- **How Code0 helped:** Updated the frontend API configuration while preserving the localhost fallback.

- **Independent verification:** Ran `npm run build` successfully in the client directory.

- **Outcome:** The frontend can use a configurable backend URL for different environments.



### Activity 3: Backend Error Handling



- **Task:** Improved error handling in `monitorController.js` and `checkController.js`.

- **How Code0 helped:** Added appropriate HTTP status codes for invalid request payloads and URL validation failures, and generic responses for unexpected server errors.

- **Independent verification:** Reviewed the Git diff, ran Node.js syntax checks, and started the backend successfully with MongoDB connected.

- **Outcome:** Improved API error consistency and avoided exposing unexpected internal error messages to clients.



### Independent Review



Code0 suggestions were not accepted blindly. Changes were inspected, syntax-checked, and tested through the available build and server startup checks.




## Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### API Endpoints
![API Endpoints](screenshots/api-endpoints.png)

### Monitoring History
![Monitoring History](screenshots/monitoring-history.png)

### Settings
![Settings](screenshots/settings.png)

## Testing

The following features were manually tested:

- Creating API monitors
- Editing existing monitors
- Running manual health checks
- Checking UP and DOWN status
- Pausing and activating monitors
- Viewing monitoring history
- Deleting monitors and associated history
- Rejecting invalid URLs
- Displaying dashboard statistics

The frontend production build and backend startup were also verified.
## Application Architecture

The application follows a client-server architecture.

- Frontend: React communicates with the backend using REST APIs.
- Backend: Node.js and Express handle API requests and business logic.
- Database: MongoDB stores monitor configurations and health-check history.
- Scheduler: node-cron automatically triggers periodic health checks.

React Client → Express REST API → MongoDB

The backend scheduler independently checks active monitors based on their configured intervals.
## Known Limitations

- User authentication and authorization are not implemented.
- The monitoring scheduler runs inside the backend process.
- Multiple backend instances may execute duplicate scheduled checks.
- Local MongoDB is currently used for development.
- Production deployment requires a remotely accessible database.
- URL validation needs additional DNS rebinding protection before public production deployment.
- Automated test coverage is not yet implemented.
