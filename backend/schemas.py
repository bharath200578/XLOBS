from decimal import Decimal
from typing import Annotated
from pydantic import BaseModel, ConfigDict, Field, model_validator

Count = Annotated[int, Field(strict=True, ge=0, le=10_000_000)]
Positive = Annotated[int, Field(strict=True, gt=0, le=10_000_000)]
Title = Annotated[str, Field(min_length=3, max_length=150)]
Text = Annotated[str, Field(min_length=10, max_length=5000)]


class Input(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


class MemoryCreate(Input):
    title: Title
    description: str = Field(min_length=10, max_length=150000)
    category: str = Field(default="general", min_length=1, max_length=50)


class DecisionCreate(Input):
    title: Title
    description: Text
    expected_orders: Positive
    kitchen_capacity: Count
    delivery_capacity: Count
    inventory_capacity: Count
    average_order_value: Decimal = Field(gt=0, max_digits=9, decimal_places=2)
    use_memory: bool = True


class ReconsiderRequest(Input):
    decision_id: Positive
    expected_orders: Positive | None = None
    kitchen_capacity: Count | None = None
    delivery_capacity: Count | None = None
    inventory_capacity: Count | None = None

    @model_validator(mode="after")
    def require_update(self):
        if len(self.model_dump(exclude_none=True)) < 2:
            raise ValueError("Provide at least one order or capacity value")
        return self


class OutcomeCreate(Input):
    decision_id: Positive
    actual_orders: Count
    completed_orders: Count
    cancelled_orders: Count
    financial_impact: Decimal = Field(
        default=Decimal("0"), max_digits=14, decimal_places=2
    )
    outcome: str = Field(min_length=3, max_length=5000)
    lesson: str = Field(min_length=3, max_length=5000)
