from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field

class EquipmentCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    inventory_number: str = Field(min_length=1, max_length=100)
    category: str = Field(min_length=1, max_length=120)
    description: Optional[str] = None

class EquipmentUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=255)
    inventory_number: Optional[str] = Field(default=None, min_length=1, max_length=100)
    category: Optional[str] = Field(default=None, min_length=1, max_length=120)
    description: Optional[str] = None

class EquipmentRead(BaseModel):
    id: int
    name: str
    inventory_number: str
    category: str
    description: Optional[str]
    created_at: datetime
    is_issued: bool = False
    model_config = ConfigDict(from_attributes=True)

class RecipientCreate(BaseModel):
    full_name: str = Field(min_length=1, max_length=255)
    group_name: Optional[str] = None
    phone: Optional[str] = None

class RecipientUpdate(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=1, max_length=255)
    group_name: Optional[str] = None
    phone: Optional[str] = None

class RecipientRead(BaseModel):
    id: int
    full_name: str
    group_name: Optional[str]
    phone: Optional[str]
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class LoanCreate(BaseModel):
    equipment_id: int
    recipient_id: int
    due_date: Optional[datetime] = None
    comment: Optional[str] = None

class LoanReturn(BaseModel):
    comment: Optional[str] = None

class LoanRead(BaseModel):
    id: int
    equipment_id: int
    recipient_id: int
    issued_at: datetime
    returned_at: Optional[datetime]
    due_date: Optional[datetime]
    comment: Optional[str]
    model_config = ConfigDict(from_attributes=True)

class StatisticsRead(BaseModel):
    total_equipment: int
    available_equipment: int
    issued_equipment: int
    total_recipients: int
    total_loans: int
    overdue_active_loans: int
