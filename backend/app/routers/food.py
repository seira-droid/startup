
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, Depends

from app.core.security import get_current_user_and_db
from app.core.supabase import supabase

from app.schemas.food import (
    FoodListingCreate,
    FoodListingUpdate,
    ReservationCreate
)


router = APIRouter(
    prefix="/food",
    tags=["Food Discovery"]
)


# Calculate the remaining quantity for food listings
def add_remaining_quantity(food_listings):
    if not food_listings:
        return food_listings

    listing_ids = [listing["id"] for listing in food_listings]

    response = supabase.rpc(
        "get_food_remaining_quantities",
        {"p_food_listing_ids": listing_ids}
    ).execute()

    remaining_map = {
        item["food_listing_id"]: item["remaining_quantity"]
        for item in response.data
    }

    for listing in food_listings:
        listing["remaining_quantity"] = remaining_map.get(
            listing["id"], 0
        )

    return [
        listing for listing in food_listings
        if listing["remaining_quantity"] > 0
    ]


# Get all available, non-expired food listings
@router.get("/available")
def get_available_food():
    try:
        current_time = datetime.now(timezone.utc).isoformat()

        response = (
            supabase
            .table("food_listings")
            .select("*")
            .eq("status", "available")
            .gt("best_before", current_time)
            .execute()
        )

        food_listings = add_remaining_quantity(response.data)

        return {
            "status": "success",
            "count": len(food_listings),
            "food_listings": food_listings
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Could not fetch food listings: {str(e)}"
        )


# Get the logged-in user's household
@router.get("/my-household")
def get_my_household(
    auth_data=Depends(get_current_user_and_db)
):
    current_user = auth_data["user"]
    db = auth_data["db"]

    try:
        response = (
            db
            .table("households")
            .select("*")
            .eq("user_id", str(current_user.id))
            .single()
            .execute()
        )

        return {
            "status": "success",
            "household": response.data
        }

    except Exception as e:
        raise HTTPException(
            status_code=404,
            detail=f"Household not found: {str(e)}"
        )


# Create a new food listing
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


# Get food listings belonging to the logged-in household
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

        if not household_response.data:
            raise HTTPException(
                status_code=404,
                detail="Household not found"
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

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Could not fetch your food listings: {str(e)}"
        )


# Reserve food from an available listing
@router.post("/{listing_id}/reserve")
def reserve_food(
    listing_id: str,
    reservation: ReservationCreate,
    auth_data=Depends(get_current_user_and_db)
):
    db = auth_data["db"]

    try:
        pickup_time = (
            reservation.pickup_time.isoformat()
            if reservation.pickup_time
            else None
        )

        response = db.rpc(
            "reserve_food",
            {
                "p_food_listing_id": listing_id,
                "p_quantity": reservation.quantity,
                "p_pickup_time": pickup_time
            }
        ).execute()

        return {
            "status": "success",
            "reservation": response.data
        }

    except Exception as e:
        error_message = str(e)

        if any(message in error_message.lower() for message in [
            "exceeds available quantity",
            "not available",
            "has expired",
            "cannot reserve",
            "invalid pickup time",
            "not found",
            "authentication required",
            "own household"
        ]):
            raise HTTPException(
                status_code=400,
                detail=error_message
            )

        raise HTTPException(
            status_code=500,
            detail=f"Could not create reservation: {error_message}"
        )


# Cancel an existing reservation
@router.post("/reservations/{reservation_id}/cancel")
def cancel_reservation(
    reservation_id: str,
    auth_data=Depends(get_current_user_and_db)
):
    db = auth_data["db"]

    try:
        response = db.rpc(
            "cancel_reservation",
            {
                "p_reservation_id": reservation_id
            }
        ).execute()

        return {
            "status": "success",
            "reservation": response.data
        }

    except Exception as e:
        error_message = str(e)

        if any(message in error_message.lower() for message in [
            "reservation not found",
            "only cancel your own reservation",
            "cannot be cancelled",
            "authentication required"
        ]):
            raise HTTPException(
                status_code=400,
                detail=error_message
            )

        raise HTTPException(
            status_code=500,
            detail=f"Could not cancel reservation: {error_message}"
        )


# Update an existing food listing
@router.put("/update/{listing_id}")
def update_food_listing(
    listing_id: str,
    food: FoodListingUpdate,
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

        household_id = household_response.data["id"]

        update_data = food.model_dump(
            exclude_unset=True,
            mode="json"
        )

        if not update_data:
            raise HTTPException(
                status_code=400,
                detail="No fields provided for update"
            )

        response = (
            db
            .table("food_listings")
            .update(update_data)
            .eq("id", listing_id)
            .eq("household_id", household_id)
            .eq("status", "available")
            .select("*")
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="Food listing not found or cannot be updated"
            )

        return {
            "status": "success",
            "message": "Food listing updated successfully",
            "food_listing": response.data[0]
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Could not update food listing: {str(e)}"
        )


# Remove a food listing
@router.delete("/remove/{listing_id}")
def remove_food_listing(
    listing_id: str,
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

        household_id = household_response.data["id"]

        response = (
            db
            .table("food_listings")
            .update({"status": "removed"})
            .eq("id", listing_id)
            .eq("household_id", household_id)
            .eq("status", "available")
            .select("*")
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="Food listing not found or cannot be removed"
            )

        return {
            "status": "success",
            "message": "Food listing removed successfully",
            "food_listing": response.data[0]
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Could not remove food listing: {str(e)}"
        )


# Get details of an individual available food listing
@router.get("/{listing_id}")
def get_food_listing_details(listing_id: str):
    try:
        current_time = datetime.now(timezone.utc).isoformat()

        response = (
            supabase
            .table("food_listings")
            .select("*")
            .eq("id", listing_id)
            .eq("status", "available")
            .gt("best_before", current_time)
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="Food listing not found or no longer available"
            )

        food_listings = add_remaining_quantity(response.data)

        if not food_listings:
            raise HTTPException(
                status_code=404,
                detail="No remaining food quantity available"
            )

        return {
            "status": "success",
            "food_listing": food_listings[0]
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Could not fetch food listing details: {str(e)}"
        )
