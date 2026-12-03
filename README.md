
# Blog API

A full-stack blog application built as part of The Odin Project.

## Features

### Reader
- Register and log in.
- View published blog posts.
- Read individual posts.
- Add comments to posts.

### Author
- Log in as an author.
- Create and edit posts.
- Publish and unpublish posts.
- Delete posts.
- View and delete comments.

## Technologies Used

- **Frontend:** React, Vite, CSS
- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Authentication:** JWT and bcrypt

## Project Structure

```text
blog-api/
├── backend/
├── reader-frontend/
├── author-frontend/
└── README.md
```

## Installation

Clone the repository:

```bash
git clone git@github.com:hibafthmaa-coder/blog-api.git
cd blog-api
```

### 1. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
DATABASE_URL="postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/blog_api"
JWT_SECRET="your_secret_key"
PORT=3000
```

Create the database `blog_api` in PostgreSQL, then run:

```bash
npx prisma migrate deploy
npm run dev
```

Backend runs at:

`http://localhost:3000`

### 2. Reader frontend

Open another terminal:

```bash
cd ~/repos/blog-api/reader-frontend
npm install
npm run dev
```

Reader app:

`http://localhost:5173`

### 3. Author frontend

Open another terminal:

```bash
cd ~/repos/blog-api/author-frontend
npm install
npm run dev
```

Author app:

`http://localhost:5174`

## Author Account

New registrations receive the READER role by default.

To promote a user to AUTHOR locally, run this SQL command in PostgreSQL:

```sql
UPDATE "User"
SET role = 'AUTHOR'
WHERE email = 'your-email@example.com';
```

Log in again after changing the role.

## Author

Hiba Fathima
