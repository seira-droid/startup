from app.schemas.food import FoodListingCreate
from app.core.supabase import supabase
from fastapi import APIRouter, HTTPException, Depends
from app.core.security import get_current_user_and_db

router = APIRouter(
    prefix="/food",
    tags=["Food Discovery"]
)

@router.get("/available")
def get_available_food():
    try:
        response = (
            supabase
            .table("food_listings")
            .select("*")
            .eq("status", "available")
            .execute()
        )

        return {
            "status": "success",
            "count": len(response.data),
            "food_listings": response.data
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Could not fetch food listings: {str(e)}"
        )
@router.get("/my-household")
def get_my_household(
    auth_data=Depends(get_current_user_and_db)
):
    current_user = auth_data["user"]
    db = auth_data["db"]

    response = (
        db
        .table("households")
        .select("*")
        .eq("user_id", str(current_user.id))
        .single()
        .execute()
    )

    if not response.data:
        raise HTTPException(
            status_code=404,
            detail="Household not found"
        )

    return {
        "status": "success",
        "household": response.data
    }
@router.post("/create")
def create_food_listing(
    food: FoodListingCreate,
    auth_data=Depends(get_current_user_and_db)
):
    current_user = auth_data["user"]
    db = auth_data["db"]

    try:
        household_response = (
            db
            .table("households")
            .select("id")
            .eq("user_id", str(current_user.id))
            .single()
            .execute()
        )

        if not household_response.data:
            raise HTTPException(
                status_code=404,
                detail="Household not found"
            )

        listing_data = food.model_dump(
            exclude_none=True,
            mode="json"
        )

        listing_data["household_id"] = household_response.data["id"]
        listing_data["status"] = "available"

        response = (
            db
            .table("food_listings")
            .insert(listing_data)
            .execute()
        )

        return {
            "status": "success",
            "message": "Food listing created successfully",
            "food_listing": response.data[0]
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Could not create food listing: {str(e)}"
        )
@router.get("/my-listings")
def get_my_food_listings(
    auth_data=Depends(get_current_user_and_db)
):
    current_user = auth_data["user"]
    db = auth_data["db"]

    try:
        household_response = (
            db
            .table("households")
            .select("id")
            .eq("user_id", str(current_user.id))
            .single()
            .execute()
        )

        household_id = household_response.data["id"]

        response = (
            db
            .table("food_listings")
            .select("*")
            .eq("household_id", household_id)
            .order("created_at", desc=True)
            .execute()
        )

        return {
            "status": "success",
            "count": len(response.data),
            "food_listings": response.data
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Could not fetch your food listings: {str(e)}"
        )