# Daymark — Personal To-Do App

A full-stack, multi-user task manager built with React, Node.js, Express, and MongoDB. Each account has a private workspace for creating, updating, completing, reopening, searching, filtering, and deleting personal tasks.

## Features

- Create an account, sign in, and sign out.
- Add tasks with a title, description, priority, and optional due date and time.
- Edit, delete, complete, and reopen tasks.
- Search task titles and descriptions; filter by task view and priority.
- See totals, completion progress, due-today items, overdue tasks, and upcoming tasks.
- Update your profile name and change your password.
- Enforce task ownership in the API on list, edit, complete, and delete operations.
- Hash passwords, validate input, rate-limit sign-in and registration, and set common security headers.

## Technology

- Frontend: React 18 and Vite
- Backend: Node.js, Express, Mongoose
- Database: MongoDB
- Authentication: bcrypt password hashes and signed JSON Web Tokens

## Run it locally

### Prerequisites

- Node.js 20.19.0 or newer and npm (required by Mongoose 9)
- A local MongoDB server or a MongoDB Atlas connection string

### 1. Configure MongoDB and the API

From the project root, install the API dependencies and copy the example environment file if you do not already have `server/.env`:

```powershell
npm install --prefix server
if (-not (Test-Path server/.env)) { Copy-Item server/.env.example server/.env }
```

Edit `server/.env`. Set `MONGODB_URI` to your database, and replace `JWT_SECRET` with a private random string at least 32 characters long. Keep `.env` private; it is excluded from Git.

### 2. Install the frontend

```powershell
npm install --prefix client
```

### 3. Start the app

Make sure MongoDB is running and `server/.env` is configured, then from the project root run:

```powershell
npm run dev
```

This starts both servers without a separate root dependency. Open [http://localhost:5173](http://localhost:5173). The API listens on [http://localhost:5000](http://localhost:5000); the Vite development server proxies `/api` requests to it, including when Vite selects another port because 5173 is occupied. You can check API health at [http://localhost:5000/api/health](http://localhost:5000/api/health). If the sign-in page says the server is disconnected, confirm MongoDB is running and check the API terminal for the connection error.

To run only one side, use `npm run dev:client` or `npm run dev:server` from the root. To make a production frontend bundle, run `npm run build`.

## Environment variables

| Variable | Purpose | Example |
| --- | --- | --- |
| `PORT` | API port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/personal_todo` |
| `JWT_SECRET` | Private key used to sign sessions; use a long random value | Set locally; never commit it |
| `CLIENT_ORIGIN` | Browser origin allowed by CORS | `http://localhost:5173` |
| `VITE_API_URL` | Optional frontend API base URL; local development defaults to the Vite `/api` proxy | `https://api.example.com/api` |

## Project structure

```text
client/
  index.html                    App title and browser entry point
  src/main.jsx                  React entry point and global styles
  src/App.jsx                   Session state, data loading, and app actions
  src/api.js                    Shared HTTP helper and auth header
  src/components/AuthScreen.jsx Registration and login screens
  src/components/Dashboard.jsx  Task overview, counters, search, and filters
  src/components/TaskModal.jsx  Create and edit task form
  src/components/ProfileModal.jsx Profile and password forms
  src/styles.css                Responsive visual design
server/
  .env.example                  Safe template for local configuration
  src/server.js                 Express app, middleware, and route mounting
  src/config/db.js              MongoDB connection
  src/middleware/auth.js        Verifies the session token
  src/middleware/errors.js      Shared API error responses
  src/models/User.js            User account schema
  src/models/Task.js            Task schema with required owner
  src/routes/auth.js            Registration and login
  src/routes/tasks.js           Owner-scoped task operations
  src/routes/profile.js         Profile and password operations
```

## How task privacy works

The browser sends a signed session token with each private API request. The authentication middleware verifies it and puts the account ID on `req.userId`. When a task is created, the API sets `owner` from that verified ID; it never accepts an owner ID from the form. Listing uses `{ owner: req.userId }`, and edits and deletes use both the task ID and `{ owner: req.userId }` in the database query. A task belonging to another account therefore behaves like a missing task, even if its ID is guessed. The interface's filters are for convenience; they are not used as an access-control boundary.

Passwords are hashed with bcrypt before storage. The profile endpoints return only a user's public fields. There is no admin account, task sharing, or task assignment feature.

## API routes

| Method | Route | Sign-in required | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | No | Create a new account |
| `POST` | `/api/auth/login` | No | Sign in and receive a session token |
| `GET` | `/api/tasks` | Yes | List only the signed-in user's tasks |
| `POST` | `/api/tasks` | Yes | Create a task owned by the signed-in user |
| `PATCH` | `/api/tasks/:id` | Yes | Edit or complete an owned task |
| `DELETE` | `/api/tasks/:id` | Yes | Delete an owned task |
| `GET` | `/api/users/me` | Yes | Read the signed-in user's profile |
| `PATCH` | `/api/users/me` | Yes | Change the profile name |
| `PATCH` | `/api/users/password` | Yes | Verify and change the password |

## Code walkthrough, file by file

1. **`client/src/main.jsx`** imports React, the root component, and CSS, then mounts the app into `#root`.
2. **`client/src/api.js`** centralizes browser requests. It attaches the bearer token and turns API errors into readable messages.
3. **`client/src/App.jsx`** restores the saved session, loads tasks, and owns create, update, delete, and profile-save actions. It passes data and callbacks down to the page components.
4. **`AuthScreen.jsx`** switches between registration and login. The form sends credentials to the API and passes the returned token and public user back to `App`.
5. **`Dashboard.jsx`** derives the counts, progress, search results, and visible task list from the tasks it receives. Each button calls a parent action so the API remains the source of saved data.
6. **`TaskModal.jsx`** handles one task form for both adding and editing. It converts the local date input to an ISO timestamp before saving.
7. **`ProfileModal.jsx`** submits profile-name changes and sends both passwords to the protected password endpoint.
8. **`styles.css`** defines the visual system, dashboard layout, dialogs, responsive mobile navigation, and reduced-motion support.
9. **`server/src/server.js`** configures security headers, JSON parsing, CORS, authentication routes, and the protected task and profile routes. It connects to MongoDB before accepting requests.
10. **`server/src/middleware/auth.js`** verifies each bearer token and supplies the account ID to protected routes.
11. **`server/src/models/User.js`** defines account fields and prevents password hashes from being returned by default.
12. **`server/src/models/Task.js`** requires an owner on every task and limits priority values to the supported choices.
13. **`server/src/routes/auth.js`** validates signup inputs, hashes new passwords, checks login credentials, and issues a seven-day token.
14. **`server/src/routes/tasks.js`** validates task data and scopes every read or mutation by the verified owner ID.
15. **`server/src/routes/profile.js`** returns and updates only the signed-in account's profile and verifies the current password before changing it.
16. **`server/src/config/db.js`** opens the MongoDB connection using the private URI in `.env`.
17. **`server/src/middleware/errors.js`** converts validation, duplicate-account, and unexpected failures into API responses.

