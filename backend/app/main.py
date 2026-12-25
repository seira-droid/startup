from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from app.core.security import get_current_user, get_current_user_and_db
from app.core.supabase import supabase
from app.routers.food import router as food_router
from app.routers.orders import router as orders_router

app = FastAPI(
    title="Surplus Food Sharing Platform API",
    description="Backend API for a hyperlocal surplus homemade food sharing platform",
    version="1.0.0"
)

app.include_router(food_router)
app.include_router(orders_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {
        "message": "Surplus Food Sharing Platform API is running!"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


@app.get("/test-db")
def test_database():
    try:
        response = (
            supabase
            .table("food_listings")
            .select("*")
            .limit(1)
            .execute()
        )

        return {
            "status": "success",
            "message": "FastAPI connected to Supabase successfully",
            "data": response.data
        }

    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }


@app.get("/auth/me")
def get_my_profile(current_user=Depends(get_current_user)):
    return {
        "status": "success",
        "user_id": str(current_user.id),
        "email": current_user.email
    }
@app.get("/auth/test-db")
def test_authenticated_database(
    auth_data=Depends(get_current_user_and_db)
):
    current_user = auth_data["user"]
    db = auth_data["db"]

    response = (
        db
        .table("food_listings")
        .select("id")
        .limit(1)
        .execute()
    )

    return {
        "status": "success",
        "message": "Authenticated Supabase database access successful",
        "user_id": str(current_user.id),
        "visible_rows": len(response.data)
    }