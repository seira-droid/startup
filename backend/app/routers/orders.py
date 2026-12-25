from fastapi import APIRouter, Depends
from app.core.security import get_current_user_and_db

router = APIRouter(prefix="/orders", tags=["Orders"])

@router.get("/my")
def my_orders(auth_data=Depends(get_current_user_and_db)):
    response = auth_data["db"].rpc("get_my_orders", {}).execute()
    return {"status": "success", "orders": response.data}