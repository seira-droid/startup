# Share-Plate Frontend

React frontend for Share-Plate, a hyperlocal surplus homemade food sharing platform.

## Technology Stack

- React 19
- Vite
- React Router
- Supabase JavaScript Client
- CSS

## Setup

### 1. Navigate to frontend

`cd frontend`

### 2. Install dependencies

`npm install`

### 3. Configure environment variables

Create a `.env` file inside the frontend folder:

`VITE_SUPABASE_URL=your_supabase_project_url`

`VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key`

Never expose Supabase service-role keys in frontend code.

## Run the Development Server

`npm run dev`

The application normally runs at:

http://localhost:5173

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

## Current Features

### Authentication
- User registration
- Email verification
- User login
- Authentication state management
- Logout
- Protected routes

### Dashboard
- Display logged-in user's email
- Check household registration
- Display household information
- Navigate to household registration and management

### Household Management
- Register a household
- Save household name, address, and phone number
- View existing household information
- Update household details

Household registration is optional for users who only want to discover and collect food.

## Application Routes

| Route | Description |
|---|---|
| `/register` | User registration |
| `/login` | User login |
| `/dashboard` | User dashboard |
| `/household/register` | Register household |
| `/household/manage` | Manage household details |

Protected routes require an authenticated user.

## Backend Integration

The frontend uses Supabase Authentication and connects to the FastAPI backend for food-related operations.

Authenticated backend requests require the user's Supabase access token.

## Production Build

`npm run build`

The production files are generated in the `dist/` directory.

## Security

- Keep `.env` out of Git.
- Use the Supabase publishable key in frontend code.
- Never expose service-role keys or private credentials.
- Configure appropriate Supabase Row Level Security policies.
