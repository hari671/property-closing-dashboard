from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from models import UserRole, TransactionStatus, DocumentStatus, MilestoneStatus, RiskSeverity


# ─── Auth ────────────────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    email: EmailStr
    full_name: str
    password: str
    role: UserRole = UserRole.processor


class UserOut(BaseModel):
    id: int
    email: str
    full_name: str
    role: str
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserOut


# ─── Property ────────────────────────────────────────────────────────────────

class PropertyCreate(BaseModel):
    address: str
    city: str
    state: str
    zip_code: str
    property_type: str = "residential"
    purchase_price: float


class PropertyOut(BaseModel):
    id: int
    address: str
    city: str
    state: str
    zip_code: str
    property_type: str
    purchase_price: float
    created_at: datetime

    model_config = {"from_attributes": True}


# ─── Documents ───────────────────────────────────────────────────────────────

class DocumentCreate(BaseModel):
    name: str
    document_type: str
    required: bool = True
    notes: str = ""


class DocumentUpdate(BaseModel):
    status: Optional[DocumentStatus] = None
    notes: Optional[str] = None


class DocumentOut(BaseModel):
    id: int
    transaction_id: int
    name: str
    document_type: str
    status: str
    required: bool
    notes: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


# ─── Milestones ──────────────────────────────────────────────────────────────

class MilestoneCreate(BaseModel):
    title: str
    description: str = ""
    due_date: Optional[datetime] = None
    order_index: int = 0


class MilestoneUpdate(BaseModel):
    status: Optional[MilestoneStatus] = None
    title: Optional[str] = None
    description: Optional[str] = None
    due_date: Optional[datetime] = None


class MilestoneOut(BaseModel):
    id: int
    transaction_id: int
    title: str
    description: str
    status: str
    due_date: Optional[datetime]
    completed_at: Optional[datetime]
    order_index: int
    created_at: datetime

    model_config = {"from_attributes": True}


# ─── Risk Flags ──────────────────────────────────────────────────────────────

class RiskFlagOut(BaseModel):
    id: int
    transaction_id: int
    flag_type: str
    severity: str
    description: str
    resolved: bool
    created_at: datetime

    model_config = {"from_attributes": True}


# ─── Activity Log ─────────────────────────────────────────────────────────────

class ActivityLogOut(BaseModel):
    id: int
    transaction_id: Optional[int]
    user_id: int
    action: str
    entity_type: Optional[str]
    entity_id: Optional[int]
    details: str
    created_at: datetime
    user: UserOut

    model_config = {"from_attributes": True}


# ─── Transaction ─────────────────────────────────────────────────────────────

class TransactionCreate(BaseModel):
    property: PropertyCreate
    buyer_name: str
    buyer_email: EmailStr
    buyer_phone: str = ""
    seller_name: str
    seller_email: EmailStr
    seller_phone: str = ""
    closing_date: Optional[datetime] = None
    notes: str = ""
    assigned_to_id: Optional[int] = None


class TransactionUpdate(BaseModel):
    status: Optional[TransactionStatus] = None
    buyer_name: Optional[str] = None
    buyer_email: Optional[EmailStr] = None
    buyer_phone: Optional[str] = None
    seller_name: Optional[str] = None
    seller_email: Optional[EmailStr] = None
    seller_phone: Optional[str] = None
    closing_date: Optional[datetime] = None
    notes: Optional[str] = None
    assigned_to_id: Optional[int] = None


class TransactionOut(BaseModel):
    id: int
    transaction_number: str
    property: PropertyOut
    buyer_name: str
    buyer_email: str
    buyer_phone: str
    seller_name: str
    seller_email: str
    seller_phone: str
    status: str
    assigned_to_id: Optional[int]
    assigned_to_user: Optional[UserOut]
    closing_date: Optional[datetime]
    notes: str
    created_at: datetime
    updated_at: datetime
    documents: List[DocumentOut] = []
    milestones: List[MilestoneOut] = []
    risk_flags: List[RiskFlagOut] = []

    model_config = {"from_attributes": True}


class TransactionSummary(BaseModel):
    id: int
    transaction_number: str
    property: PropertyOut
    buyer_name: str
    seller_name: str
    status: str
    assigned_to_user: Optional[UserOut]
    closing_date: Optional[datetime]
    created_at: datetime
    updated_at: datetime
    doc_completion: float = 0.0
    milestone_completion: float = 0.0

    model_config = {"from_attributes": True}


# ─── Analytics ───────────────────────────────────────────────────────────────

class AnalyticsOut(BaseModel):
    total_transactions: int
    by_status: dict
    total_value: float
    avg_value: float
    overdue_count: int
    closed_this_month: int
    pending_documents: int
    active_risk_flags: int
