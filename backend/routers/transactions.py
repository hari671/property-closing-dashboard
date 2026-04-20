from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import List, Optional
from database import get_db
import models, schemas, auth as auth_utils
from datetime import datetime
import random, string

router = APIRouter()

DEFAULT_DOCUMENTS = [
    {"name": "Purchase Agreement", "document_type": "legal", "required": True},
    {"name": "Title Commitment", "document_type": "title", "required": True},
    {"name": "Property Survey", "document_type": "survey", "required": True},
    {"name": "Inspection Report", "document_type": "inspection", "required": True},
    {"name": "Mortgage Commitment Letter", "document_type": "financial", "required": True},
    {"name": "Homeowner's Insurance Binder", "document_type": "insurance", "required": True},
    {"name": "HOA Documents", "document_type": "hoa", "required": False},
    {"name": "Closing Disclosure", "document_type": "financial", "required": True},
]

DEFAULT_MILESTONES = [
    {"title": "Contract Executed", "order_index": 1},
    {"title": "Title Search Ordered", "order_index": 2},
    {"title": "Inspection Scheduled", "order_index": 3},
    {"title": "Inspection Completed", "order_index": 4},
    {"title": "Mortgage Approved", "order_index": 5},
    {"title": "Closing Disclosure Issued", "order_index": 6},
    {"title": "Final Walkthrough", "order_index": 7},
    {"title": "Closing Day", "order_index": 8},
]


def _gen_transaction_number() -> str:
    return "TX-" + "".join(random.choices(string.digits, k=8))


@router.get("", response_model=List[schemas.TransactionSummary])
def list_transactions(
    search: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    assigned_to_id: Optional[int] = Query(None),
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth_utils.get_current_user),
):
    q = db.query(models.Transaction)

    if search:
        term = f"%{search}%"
        q = q.join(models.Property).filter(
            or_(
                models.Transaction.transaction_number.ilike(term),
                models.Transaction.buyer_name.ilike(term),
                models.Transaction.seller_name.ilike(term),
                models.Transaction.buyer_email.ilike(term),
                models.Property.address.ilike(term),
                models.Property.city.ilike(term),
            )
        )

    if status:
        q = q.filter(models.Transaction.status == status)
    if assigned_to_id:
        q = q.filter(models.Transaction.assigned_to_id == assigned_to_id)

    transactions = q.order_by(models.Transaction.updated_at.desc()).offset(skip).limit(limit).all()

    results = []
    for tx in transactions:
        docs = tx.documents
        milestones = tx.milestones
        doc_completion = (
            sum(1 for d in docs if d.status == "verified") / len(docs) * 100 if docs else 0
        )
        ms_completion = (
            sum(1 for m in milestones if m.status == "completed") / len(milestones) * 100
            if milestones
            else 0
        )
        summary = schemas.TransactionSummary(
            id=tx.id,
            transaction_number=tx.transaction_number,
            property=tx.property,
            buyer_name=tx.buyer_name,
            seller_name=tx.seller_name,
            status=tx.status,
            assigned_to_user=tx.assigned_to_user,
            closing_date=tx.closing_date,
            created_at=tx.created_at,
            updated_at=tx.updated_at,
            doc_completion=round(doc_completion, 1),
            milestone_completion=round(ms_completion, 1),
        )
        results.append(summary)
    return results


@router.post("", response_model=schemas.TransactionOut)
def create_transaction(
    data: schemas.TransactionCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth_utils.require_processor_or_admin),
):
    prop = models.Property(**data.property.model_dump())
    db.add(prop)
    db.flush()

    tx_num = _gen_transaction_number()
    while db.query(models.Transaction).filter(models.Transaction.transaction_number == tx_num).first():
        tx_num = _gen_transaction_number()

    tx = models.Transaction(
        transaction_number=tx_num,
        property_id=prop.id,
        buyer_name=data.buyer_name,
        buyer_email=data.buyer_email,
        buyer_phone=data.buyer_phone,
        seller_name=data.seller_name,
        seller_email=data.seller_email,
        seller_phone=data.seller_phone,
        closing_date=data.closing_date,
        notes=data.notes,
        assigned_to_id=data.assigned_to_id or current_user.id,
    )
    db.add(tx)
    db.flush()

    for doc_data in DEFAULT_DOCUMENTS:
        db.add(models.Document(transaction_id=tx.id, **doc_data))

    for ms_data in DEFAULT_MILESTONES:
        db.add(models.Milestone(transaction_id=tx.id, **ms_data))

    log = models.ActivityLog(
        transaction_id=tx.id,
        user_id=current_user.id,
        action="transaction_created",
        entity_type="transaction",
        entity_id=tx.id,
        details=f"Created transaction for {data.property.address}, {data.property.city}",
    )
    db.add(log)
    db.commit()
    db.refresh(tx)
    return tx


@router.get("/{transaction_id}", response_model=schemas.TransactionOut)
def get_transaction(
    transaction_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth_utils.get_current_user),
):
    tx = db.query(models.Transaction).filter(models.Transaction.id == transaction_id).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return tx


@router.patch("/{transaction_id}", response_model=schemas.TransactionOut)
def update_transaction(
    transaction_id: int,
    updates: schemas.TransactionUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth_utils.require_processor_or_admin),
):
    tx = db.query(models.Transaction).filter(models.Transaction.id == transaction_id).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")

    data = updates.model_dump(exclude_unset=True)
    old_status = tx.status
    for k, v in data.items():
        setattr(tx, k, v)
    tx.updated_at = datetime.utcnow()

    details = ", ".join(f"{k}={v}" for k, v in data.items())
    if "status" in data and data["status"] != old_status:
        details = f"Status changed from {old_status} to {data['status']}"

    log = models.ActivityLog(
        transaction_id=transaction_id,
        user_id=current_user.id,
        action="transaction_updated",
        entity_type="transaction",
        entity_id=transaction_id,
        details=details,
    )
    db.add(log)
    db.commit()
    db.refresh(tx)
    return tx


@router.delete("/{transaction_id}")
def delete_transaction(
    transaction_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth_utils.require_admin),
):
    tx = db.query(models.Transaction).filter(models.Transaction.id == transaction_id).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    db.delete(tx)
    db.commit()
    return {"detail": "Transaction deleted"}


@router.get("/{transaction_id}/activity", response_model=List[schemas.ActivityLogOut])
def get_activity(
    transaction_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth_utils.get_current_user),
):
    return (
        db.query(models.ActivityLog)
        .filter(models.ActivityLog.transaction_id == transaction_id)
        .order_by(models.ActivityLog.created_at.desc())
        .limit(50)
        .all()
    )
