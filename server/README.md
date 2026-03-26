# Eva Bloom - Server Application

This is the backend Express server for the Eva Bloom project. It handles the REST APIs, database interactions, authentication workflows, payment processing, and scheduled background tasks.

## Tech Stack
- **Environment**: Node.js + Express.js v5
- **Database & ORM**: Prisma ORM
- **Authentication**: JWT (JSON Web Tokens), bcryptjs, and Supabase JS
- **Payments**: Razorpay
- **Emails**: Resend API + @react-email/components
- **Caching**: @upstash/redis
- **Security & Validation**: Helmet, CORS, Express Rate Limit, Zod, Sanitize HTML
- **Other Utils**: Multer (File uploads), node-cron (Scheduled jobs)

## How to Start the Server

1. **Install Dependencies**
   Navigate to the `server` directory and install the packages:
   ```bash
   npm install
   ```

2. **Database & Environment Setup**
   The application uses Prisma as its ORM. Before starting the server, ensure your `.env` file is properly configured with your Database URL, Auth Secrets, Razorpay Keys, etc. Then run:
   ```bash
   npm run generate    # Generates the Prisma Client
   npm run migrate     # Applies pending database migrations
   ```

3. **Start the Development Server**
   Run the application in development mode (which restarts automatically via `nodemon` when files change):
   ```bash
   npm run dev
   ```
   *By default, the backend will listen on the port specified in your `.env` file (usually `5000` or `8000`). Verify the connected database connection logs in the terminal.*

## Available Scripts
- `npm run dev`: Starts the server with `nodemon` for active development.
- `npm start`: Starts the server standard via `node` (intended for production environments).
- `npm run seed`: Runs the database seed script located in (`prisma/seed.js`) to populate essential initial or mock data.
- `npm run db`: Opens Prisma Studio (usually at `http://localhost:5555`) to view and interact with database tables visually.
- `npm run migrate`: Syncs your Prisma schema mappings to your SQL database.
- `npm run generate`: Re-generates the Prisma Client typescript/javascript definition types.
