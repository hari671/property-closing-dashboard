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


@router.get("/{transaction_id}/milestones", response_model=List[schemas.MilestoneOut])
def list_milestones(
    transaction_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth_utils.get_current_user),
):
    _get_transaction(transaction_id, db)
    return (
        db.query(models.Milestone)
        .filter(models.Milestone.transaction_id == transaction_id)
        .order_by(models.Milestone.order_index)
        .all()
    )


@router.post("/{transaction_id}/milestones", response_model=schemas.MilestoneOut)
def create_milestone(
    transaction_id: int,
    data: schemas.MilestoneCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth_utils.require_processor_or_admin),
):
    _get_transaction(transaction_id, db)
    milestone = models.Milestone(transaction_id=transaction_id, **data.model_dump())
    db.add(milestone)

    log = models.ActivityLog(
        transaction_id=transaction_id,
        user_id=current_user.id,
        action="milestone_added",
        entity_type="milestone",
        details=f"Added milestone: {data.title}",
    )
    db.add(log)
    db.commit()
    db.refresh(milestone)
    return milestone


@router.patch("/{transaction_id}/milestones/{milestone_id}", response_model=schemas.MilestoneOut)
def update_milestone(
    transaction_id: int,
    milestone_id: int,
    updates: schemas.MilestoneUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth_utils.require_processor_or_admin),
):
    milestone = db.query(models.Milestone).filter(
        models.Milestone.id == milestone_id,
        models.Milestone.transaction_id == transaction_id,
    ).first()
    if not milestone:
        raise HTTPException(status_code=404, detail="Milestone not found")

    data = updates.model_dump(exclude_unset=True)
    for k, v in data.items():
        setattr(milestone, k, v)

    if updates.status == models.MilestoneStatus.completed and not milestone.completed_at:
        milestone.completed_at = datetime.utcnow()

    log = models.ActivityLog(
        transaction_id=transaction_id,
        user_id=current_user.id,
        action="milestone_updated",
        entity_type="milestone",
        entity_id=milestone_id,
        details=f"Updated milestone '{milestone.title}' to {milestone.status}",
    )
    db.add(log)
    db.commit()
    db.refresh(milestone)
    return milestone


@router.delete("/{transaction_id}/milestones/{milestone_id}")
def delete_milestone(
    transaction_id: int,
    milestone_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth_utils.require_processor_or_admin),
):
    milestone = db.query(models.Milestone).filter(
        models.Milestone.id == milestone_id,
        models.Milestone.transaction_id == transaction_id,
    ).first()
    if not milestone:
        raise HTTPException(status_code=404, detail="Milestone not found")
    db.delete(milestone)
    db.commit()
    return {"detail": "Milestone deleted"}
