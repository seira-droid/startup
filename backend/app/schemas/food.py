
from pydantic import BaseModel, Field, model_validator
from typing import Optional
from datetime import datetime


class FoodListingCreate(BaseModel):
    food_name: str
    description: Optional[str] = None
    image_url: Optional[str] = None
    quantity: int = Field(gt=0)
    price: float = Field(ge=0)
    is_free: bool
    prepared_at: datetime
    best_before: datetime
    pickup_address: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None

    @model_validator(mode="after")
    def validate_free_listing(self):
        if self.is_free and self.price != 0:
            raise ValueError("Free food listings must have a price of 0")
        return self

    @model_validator(mode="after")
    def validate_food_dates(self):
        if self.best_before <= self.prepared_at:
            raise ValueError("Best-before time must be after preparation time")
        return self


class FoodListingUpdate(BaseModel):
    food_name: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    quantity: Optional[int] = Field(default=None, gt=0)
    price: Optional[float] = Field(default=None, ge=0)
    is_free: Optional[bool] = None
    prepared_at: Optional[datetime] = None
    best_before: Optional[datetime] = None
    pickup_address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None

    @model_validator(mode="after")
    def validate_update(self):
        if (
            self.prepared_at is not None
            and self.best_before is not None
            and self.best_before <= self.prepared_at
        ):
            raise ValueError("Best-before time must be after preparation time")

        if self.is_free is True and self.price not in (None, 0):
            raise ValueError("Free food listings must have a price of 0")

        return self
class ReservationCreate(BaseModel):
    quantity: int = Field(gt=0)
    pickup_time: Optional[datetime] = None
