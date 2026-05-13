# EJS-Based Full-Stack CRUD Application

Server-rendered contact management app built with Express.js, MongoDB, and EJS.

## Features

- User registration and login with JWT httpOnly cookies
- Protected routes through authentication middleware
- Complete contact CRUD: create, read, update, delete
- MongoDB referencing: each contact references its owner user
- MongoDB embedding: contact notes and address are embedded inside the contact document
- Search, status filtering, compound indexes, and duplicate contact protection
- Production-minded middleware: Helmet, compression, rate limiting, request logging

## Tech Stack

Node.js, Express.js, MongoDB, Mongoose, EJS, JWT, bcrypt

## Routes

### Auth

```text
GET  /register
POST /register
GET  /login
POST /login
POST /logout
```

### Contacts

```text
GET    /contacts
GET    /contacts/new
POST   /contacts
GET    /contacts/:id
GET    /contacts/:id/edit
PUT    /contacts/:id
DELETE /contacts/:id
POST   /contacts/:id/notes
DELETE /contacts/:id/notes/:noteId
```

## Local Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Update `.env` with your MongoDB URI and JWT secret.

## Verification

```bash
npm test
npm run smoke
```

`npm run smoke` starts the app on a temporary port and verifies registration, protected contact creation, contact reading, embedded notes, and deletion.

## Render Deployment

Build command:

```bash
npm install
```

Start command:

```bash
npm start
```

Required Render environment variables:

```env
NODE_ENV=production
MONGO_URI=
JWT_SECRET=
```

Render provides `PORT` automatically.
