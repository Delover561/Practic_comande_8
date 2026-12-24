from datetime import datetime
from fastapi import APIRouter, Depends
from sqlalchemy import select, func
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.models import Equipment, Recipient, Loan
from backend.schemas import StatisticsRead

router = APIRouter(tags=["Статистика"])

@router.get("/statistics", response_model=StatisticsRead)
def get_statistics(db: Session = Depends(get_db)):
    total_equipment = db.scalar(select(func.count(Equipment.id))) or 0
    issued_equipment = db.scalar(select(func.count(Loan.id)).where(
        Loan.returned_at.is_(None)
    )) or 0
    total_recipients = db.scalar(select(func.count(Recipient.id))) or 0
    total_loans = db.scalar(select(func.count(Loan.id))) or 0
    overdue = db.scalar(select(func.count(Loan.id)).where(
        Loan.returned_at.is_(None),
        Loan.due_date.is_not(None),
        Loan.due_date < datetime.utcnow()
    )) or 0

    # Имена total_equipment / available_equipment / issued_equipment
    # соответствуют frontend/js/statistics.js в предоставленном репозитории.
    return StatisticsRead(
        total_equipment=total_equipment,
        available_equipment=total_equipment - issued_equipment,
        issued_equipment=issued_equipment,
        total_recipients=total_recipients,
        total_loans=total_loans,
        overdue_active_loans=overdue,
    )
