from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
import models, schemas, auth as auth_utils
from datetime import datetime

router = APIRouter()


def _get_transaction(transaction_id: int, db: Session) -> models.Transaction:
    tx = db.query(models.Transaction).filter(models.Transaction.id == transaction_id).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return tx


@router.get("/{transaction_id}/documents", response_model=List[schemas.DocumentOut])
def list_documents(
    transaction_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth_utils.get_current_user),
):
    _get_transaction(transaction_id, db)
    return db.query(models.Document).filter(models.Document.transaction_id == transaction_id).all()


@router.post("/{transaction_id}/documents", response_model=schemas.DocumentOut)
def create_document(
    transaction_id: int,
    doc_data: schemas.DocumentCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth_utils.require_processor_or_admin),
):
    _get_transaction(transaction_id, db)
    doc = models.Document(transaction_id=transaction_id, **doc_data.model_dump())
    db.add(doc)

    log = models.ActivityLog(
        transaction_id=transaction_id,
        user_id=current_user.id,
        action="document_added",
        entity_type="document",
        details=f"Added document: {doc_data.name}",
    )
    db.add(log)
    db.commit()
    db.refresh(doc)
    return doc


@router.patch("/{transaction_id}/documents/{doc_id}", response_model=schemas.DocumentOut)
def update_document(
    transaction_id: int,
    doc_id: int,
    updates: schemas.DocumentUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth_utils.require_processor_or_admin),
):
    doc = db.query(models.Document).filter(
        models.Document.id == doc_id,
        models.Document.transaction_id == transaction_id,
    ).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    data = updates.model_dump(exclude_unset=True)
    for k, v in data.items():
        setattr(doc, k, v)
    doc.updated_at = datetime.utcnow()

    log = models.ActivityLog(
        transaction_id=transaction_id,
        user_id=current_user.id,
        action="document_updated",
        entity_type="document",
        entity_id=doc_id,
        details=f"Updated document '{doc.name}' status to {doc.status}",
    )
    db.add(log)
    db.commit()
    db.refresh(doc)
    return doc


@router.delete("/{transaction_id}/documents/{doc_id}")
def delete_document(
    transaction_id: int,
    doc_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth_utils.require_processor_or_admin),
):
    doc = db.query(models.Document).filter(
        models.Document.id == doc_id,
        models.Document.transaction_id == transaction_id,
    ).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    db.delete(doc)
    db.commit()
    return {"detail": "Document deleted"}
