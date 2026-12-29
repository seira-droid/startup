# Share-Plate Backend

FastAPI backend for Share-Plate, a hyperlocal surplus homemade food sharing platform.

## Technology Stack
- Python
- FastAPI
- Supabase PostgreSQL
- Supabase Authentication
- Pydantic
- Uvicorn

## Setup

1. Open the backend folder:
   `cd backend`

2. Create a virtual environment:
   `python -m venv venv`

3. Install dependencies:
   `pip install -r requirements.txt`

4. Create a `.env` file in the backend folder with:
   `SUPABASE_URL=your_supabase_project_url`
   `SUPABASE_KEY=your_supabase_key`

5. Start the server:
   `uvicorn app.main:app --reload`

## API Documentation

- Swagger UI: http://127.0.0.1:8000/docs
- ReDoc: http://127.0.0.1:8000/redoc

## Available Endpoints

### General
| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API welcome message |
| GET | `/health` | Health check |
| GET | `/test-db` | Database connectivity test |

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| GET | `/auth/me` | Get authenticated user profile |
| GET | `/auth/test-db` | Test authenticated database access |

### Food
| Method | Endpoint | Description |
|---|---|---|
| GET | `/food/available` | Discover available food |
| GET | `/food/{listing_id}` | Get food listing details |
| GET | `/food/my-household` | Get user's household |
| POST | `/food/create` | Create food listing |
| GET | `/food/my-listings` | Get user's listings |
| PUT | `/food/update/{listing_id}` | Update food listing |
| DELETE | `/food/remove/{listing_id}` | Remove food listing |
| POST | `/food/{listing_id}/reserve` | Reserve food |
| POST | `/food/reservations/{reservation_id}/cancel` | Cancel reservation |

Protected endpoints require a valid Supabase access token.

## Security
- Keep `.env` out of Git.
- Never publish secret or service-role keys.
- Review diagnostic endpoints before production deployment.
