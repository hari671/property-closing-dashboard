from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import get_db
import models, schemas, auth as auth_utils
from datetime import datetime, timezone

router = APIRouter()


@router.get("", response_model=schemas.AnalyticsOut)
def get_analytics(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth_utils.get_current_user),
):
    total = db.query(models.Transaction).count()

    by_status = {}
    for status in models.TransactionStatus:
        count = db.query(models.Transaction).filter(models.Transaction.status == status.value).count()
        by_status[status.value] = count

    value_result = db.query(
        func.sum(models.Property.purchase_price),
        func.avg(models.Property.purchase_price),
    ).join(models.Transaction, models.Transaction.property_id == models.Property.id).first()

    total_value = float(value_result[0] or 0)
    avg_value = float(value_result[1] or 0)

    now = datetime.now(timezone.utc)
    overdue = (
        db.query(models.Transaction)
        .filter(
            models.Transaction.closing_date < now,
            models.Transaction.status.notin_(["closed", "cancelled"]),
        )
        .count()
    )

    first_of_month = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    closed_this_month = (
        db.query(models.Transaction)
        .filter(
            models.Transaction.status == "closed",
            models.Transaction.updated_at >= first_of_month,
        )
        .count()
    )

    pending_docs = (
        db.query(models.Document)
        .filter(models.Document.status == "pending", models.Document.required == True)
        .count()
    )

    active_flags = (
        db.query(models.RiskFlag).filter(models.RiskFlag.resolved == False).count()
    )

    return schemas.AnalyticsOut(
        total_transactions=total,
        by_status=by_status,
        total_value=total_value,
        avg_value=avg_value,
        overdue_count=overdue,
        closed_this_month=closed_this_month,
        pending_documents=pending_docs,
        active_risk_flags=active_flags,
    )
