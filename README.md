# Employee Management System

A Thai-language web project for managing employee records. It pairs a browser-based dashboard with an Express API backed by MySQL.

## What you can explore

- A dashboard with employee search, a record list, and an add-employee form
- Salary calculation and report sections in the interface
- API endpoints for listing, viewing, creating, updating, and deleting employee records

## Run locally

1. Install Node.js with npm and start a local MySQL instance. Configure the database used by the backend before starting the API.
2. From the repository root, run:

~~~sh
cd backend
npm install
npm start
~~~

3. The API defaults to `http://localhost:5000`. Serve the [frontend](frontend) folder with a local static-file server and open [login.html](frontend/login.html).

## Project structure

- [backend/app.js](backend/app.js) starts Express and registers the employee API routes.
- [backend/routes](backend/routes) contains the employee data operations.
- [frontend](frontend) contains the sign-in page, dashboard, styles, and browser scripts.

Use local sample data to explore the dashboard.
