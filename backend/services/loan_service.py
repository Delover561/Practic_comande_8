from datetime import datetime
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from backend.models import Equipment, Recipient, Loan

class LoanService:
    @staticmethod
    def issue_equipment(db, equipment_id: int, recipient_id: int,
                        comment: str | None = None,
                        due_date: datetime | None = None):
        equipment = db.scalar(select(Equipment).where(Equipment.id == equipment_id))
        if equipment is None:
            raise ValueError("Оборудование не найдено")

        recipient = db.scalar(select(Recipient).where(Recipient.id == recipient_id))
        if recipient is None:
            raise ValueError("Получатель не найден")

        active_loan = db.scalar(select(Loan).where(
            Loan.equipment_id == equipment_id,
            Loan.returned_at.is_(None)
        ))
        if active_loan is not None:
            raise ValueError("Оборудование уже выдано")

        loan = Loan(
            equipment_id=equipment_id,
            recipient_id=recipient_id,
            issued_at=datetime.utcnow(),
            returned_at=None,
            due_date=due_date,
            comment=comment,
        )
        try:
            db.add(loan)
            db.commit()
            db.refresh(loan)
            return loan
        except IntegrityError:
            db.rollback()
            raise ValueError("Не удалось выдать оборудование: оно уже выдано")
        except Exception:
            db.rollback()
            raise

    @staticmethod
    def return_equipment(db, loan_id: int, comment: str | None = None):
        loan = db.scalar(select(Loan).where(Loan.id == loan_id))
        if loan is None:
            raise ValueError("Операция выдачи не найдена")
        if loan.returned_at is not None:
            raise ValueError("Оборудование уже возвращено")

        loan.returned_at = datetime.utcnow()
        if comment:
            loan.comment = f"{loan.comment}\nВозврат: {comment}".strip() if loan.comment else comment

        try:
            db.commit()
            db.refresh(loan)
            return loan
        except Exception:
            db.rollback()
            raise
