from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.models import Loan
from backend.schemas import LoanCreate, LoanRead, LoanReturn
from backend.services.loan_service import LoanService

router = APIRouter(prefix="/loans", tags=["Выдачи и возвраты"])

@router.post("", response_model=LoanRead, status_code=status.HTTP_201_CREATED)
def create_loan(payload: LoanCreate, db: Session = Depends(get_db)):
    try:
        return LoanService.issue_equipment(
            db, payload.equipment_id, payload.recipient_id,
            payload.comment, payload.due_date
        )
    except ValueError as exc:
        message = str(exc)
        code = 404 if "не найдено" in message.lower() else 409
        raise HTTPException(code, message)

@router.patch("/{loan_id}/return", response_model=LoanRead)
def return_loan(loan_id: int, payload: LoanReturn, db: Session = Depends(get_db)):
    try:
        return LoanService.return_equipment(db, loan_id, payload.comment)
    except ValueError as exc:
        message = str(exc)
        code = 404 if "не найдена" in message.lower() else 409
        raise HTTPException(code, message)

@router.get("", response_model=list[LoanRead])
def list_loans(db: Session = Depends(get_db)):
    return db.scalars(select(Loan).order_by(Loan.issued_at.desc())).all()

@router.get("/active", response_model=list[LoanRead])
def list_active_loans(db: Session = Depends(get_db)):
    return db.scalars(select(Loan).where(
        Loan.returned_at.is_(None)
    ).order_by(Loan.issued_at.desc())).all()
