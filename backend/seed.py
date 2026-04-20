"""Run once to populate the database with demo data: python seed.py"""
from database import SessionLocal, engine, Base
import models
from auth import hash_password
from datetime import datetime, timedelta
import random

Base.metadata.create_all(bind=engine)
db = SessionLocal()

# Users
admin = models.User(email="admin@closingdash.com", full_name="Alex Admin", hashed_password=hash_password("admin123"), role="admin")
processor1 = models.User(email="sarah@closingdash.com", full_name="Sarah Chen", hashed_password=hash_password("pass123"), role="processor")
processor2 = models.User(email="mike@closingdash.com", full_name="Mike Torres", hashed_password=hash_password("pass123"), role="processor")
viewer = models.User(email="view@closingdash.com", full_name="Viewer User", hashed_password=hash_password("pass123"), role="viewer")

for u in [admin, processor1, processor2, viewer]:
    db.add(u)
db.flush()

PROPERTIES = [
    {"address": "142 Maple Street", "city": "Austin", "state": "TX", "zip_code": "78701", "property_type": "residential", "purchase_price": 485000},
    {"address": "88 River Bend Dr", "city": "Denver", "state": "CO", "zip_code": "80202", "property_type": "residential", "purchase_price": 620000},
    {"address": "1500 Commerce Blvd", "city": "Dallas", "state": "TX", "zip_code": "75201", "property_type": "commercial", "purchase_price": 1250000},
    {"address": "7 Sunrise Lane", "city": "Phoenix", "state": "AZ", "zip_code": "85001", "property_type": "residential", "purchase_price": 375000},
    {"address": "300 Ocean View Ave", "city": "San Diego", "state": "CA", "zip_code": "92101", "property_type": "residential", "purchase_price": 895000},
    {"address": "19 Elm Court", "city": "Nashville", "state": "TN", "zip_code": "37201", "property_type": "residential", "purchase_price": 410000},
]

TRANSACTION_DATA = [
    {"buyer_name": "James & Emily Walker", "buyer_email": "jwalker@email.com", "seller_name": "Robert Hill", "seller_email": "rhill@email.com", "status": "in_progress", "days_offset": -5},
    {"buyer_name": "Priya Sharma", "buyer_email": "psharma@email.com", "seller_name": "Linda Morgan", "seller_email": "lmorgan@email.com", "status": "under_review", "days_offset": -12},
    {"buyer_name": "Carlos & Maria Rodriguez", "buyer_email": "carlos.r@email.com", "seller_name": "First National Realty LLC", "seller_email": "fnr@email.com", "status": "approved", "days_offset": -20},
    {"buyer_name": "David Kim", "buyer_email": "dkim@email.com", "seller_name": "Susan Park", "seller_email": "spark@email.com", "status": "pending", "days_offset": -2},
    {"buyer_name": "Thomas & Jennifer Adams", "buyer_email": "tadams@email.com", "seller_name": "Pacific Coast Properties", "seller_email": "pcp@email.com", "status": "closed", "days_offset": -30},
    {"buyer_name": "Aisha Johnson", "buyer_email": "ajohnson@email.com", "seller_name": "Mark Sullivan", "seller_email": "msullivan@email.com", "status": "in_progress", "days_offset": -8},
]

DOCS = [
    {"name": "Purchase Agreement", "document_type": "legal", "required": True},
    {"name": "Title Commitment", "document_type": "title", "required": True},
    {"name": "Property Survey", "document_type": "survey", "required": True},
    {"name": "Inspection Report", "document_type": "inspection", "required": True},
    {"name": "Mortgage Commitment Letter", "document_type": "financial", "required": True},
    {"name": "Homeowner's Insurance Binder", "document_type": "insurance", "required": True},
    {"name": "HOA Documents", "document_type": "hoa", "required": False},
    {"name": "Closing Disclosure", "document_type": "financial", "required": True},
]

MILESTONES = [
    "Contract Executed",
    "Title Search Ordered",
    "Inspection Scheduled",
    "Inspection Completed",
    "Mortgage Approved",
    "Closing Disclosure Issued",
    "Final Walkthrough",
    "Closing Day",
]

processors = [processor1, processor2, admin]

import string, random as rnd

def gen_num():
    return "TX-" + "".join(rnd.choices(string.digits, k=8))

for i, (prop_data, tx_data) in enumerate(zip(PROPERTIES, TRANSACTION_DATA)):
    prop = models.Property(**prop_data)
    db.add(prop)
    db.flush()

    closing = datetime.utcnow() + timedelta(days=random.randint(14, 45))
    tx = models.Transaction(
        transaction_number=gen_num(),
        property_id=prop.id,
        buyer_name=tx_data["buyer_name"],
        buyer_email=tx_data["buyer_email"],
        buyer_phone=f"512-{random.randint(100,999)}-{random.randint(1000,9999)}",
        seller_name=tx_data["seller_name"],
        seller_email=tx_data["seller_email"],
        seller_phone=f"512-{random.randint(100,999)}-{random.randint(1000,9999)}",
        status=tx_data["status"],
        assigned_to_id=processors[i % len(processors)].id,
        closing_date=closing,
        notes="Seeded demo transaction.",
    )
    db.add(tx)
    db.flush()

    doc_statuses = {
        "pending": ["pending"] * 8,
        "in_progress": ["verified", "verified", "uploaded", "pending", "uploaded", "pending", "pending", "pending"],
        "under_review": ["verified", "verified", "verified", "verified", "uploaded", "pending", "pending", "pending"],
        "approved": ["verified"] * 7 + ["uploaded"],
        "closed": ["verified"] * 8,
        "cancelled": ["pending"] * 8,
    }
    statuses = doc_statuses.get(tx_data["status"], ["pending"] * 8)

    for j, doc_data in enumerate(DOCS):
        doc = models.Document(transaction_id=tx.id, status=statuses[j], **doc_data)
        db.add(doc)

    ms_statuses = {
        "pending": [("pending", 0)] * 8,
        "in_progress": [("completed", 1), ("completed", 1), ("completed", 1), ("in_progress", 0)] + [("pending", 0)] * 4,
        "under_review": [("completed", 1)] * 5 + [("in_progress", 0)] + [("pending", 0)] * 2,
        "approved": [("completed", 1)] * 7 + [("pending", 0)],
        "closed": [("completed", 1)] * 8,
        "cancelled": [("pending", 0)] * 8,
    }
    ms_list = ms_statuses.get(tx_data["status"], [("pending", 0)] * 8)

    for k, (title, completed) in enumerate(zip(MILESTONES, ms_list)):
        status_val, is_done = completed if isinstance(completed, tuple) else (completed, 0)
        ms = models.Milestone(
            transaction_id=tx.id,
            title=title,
            status=status_val,
            order_index=k + 1,
            completed_at=datetime.utcnow() - timedelta(days=random.randint(1, 10)) if is_done else None,
        )
        db.add(ms)

    log = models.ActivityLog(
        transaction_id=tx.id,
        user_id=processors[i % len(processors)].id,
        action="transaction_created",
        entity_type="transaction",
        entity_id=tx.id,
        details=f"Demo transaction created for {prop_data['address']}",
    )
    db.add(log)

db.commit()
print("Seed complete.")
print("  admin@closingdash.com / admin123")
print("  sarah@closingdash.com / pass123")
print("  mike@closingdash.com  / pass123")
print("  view@closingdash.com  / pass123")
db.close()
