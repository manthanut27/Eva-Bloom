# Eva Bloom - Client Application

This is the frontend client application for Eva Bloom. It is a modern single-page application built using React and Vite.

## Tech Stack
- **Framework**: React 19 + Vite
- **Styling**: Tailwind CSS v4 + Class Variance Authority (CVA) + clsx
- **Components**: Radix UI (Headless UI components) + Framer Motion (Animations)
- **State Management & Data Fetching**: Zustand (Global state), @tanstack/react-query (Server state management)
- **Forms & Validation**: React Hook Form + Zod
- **API/Auth**: Axios, Supabase JS
- **Routing**: React Router DOM (v7)

## How to Start the Client

To get this project running on your local machine:

1. **Install Dependencies**
   Make sure you are in the `client` directory and install the required npm packages. Use the package manager of your choice:
   ```bash
   npm install
   ```

2. **Start the Development Server**
   Run the following command to start the Vite development server:
   ```bash
   npm run dev
   ```
   *The server typically runs on `http://localhost:5173`. Check the terminal output for the exact URL. Opening this link in your browser will start the interactive web application.*

## Available Scripts
- `npm run dev`: Starts the local development server with Hot Module Replacement (HMR).
- `npm run build`: Compiles the application for production deployment into the `dist/` directory.
- `npm run lint`: Runs ESLint to find and fix standard JavaScript/React syntax and stylistic problems in the code.
- `npm run preview`: Bootstraps a local web server to preview the production build that was generated.
