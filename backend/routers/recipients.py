from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.models import Recipient, Loan
from backend.schemas import RecipientCreate, RecipientRead, RecipientUpdate

router = APIRouter(prefix="/recipients", tags=["Получатели"])

@router.post("", response_model=RecipientRead, status_code=status.HTTP_201_CREATED)
def create_recipient(payload: RecipientCreate, db: Session = Depends(get_db)):
    item = Recipient(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

@router.get("", response_model=list[RecipientRead])
def list_recipients(db: Session = Depends(get_db)):
    return db.scalars(select(Recipient).order_by(Recipient.id)).all()

@router.get("/{recipient_id}", response_model=RecipientRead)
def get_recipient(recipient_id: int, db: Session = Depends(get_db)):
    item = db.get(Recipient, recipient_id)
    if item is None:
        raise HTTPException(404, "Получатель не найден")
    return item

@router.patch("/{recipient_id}", response_model=RecipientRead)
def update_recipient(recipient_id: int, payload: RecipientUpdate, db: Session = Depends(get_db)):
    item = db.get(Recipient, recipient_id)
    if item is None:
        raise HTTPException(404, "Получатель не найден")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(item, key, value)
    db.commit()
    db.refresh(item)
    return item

@router.delete("/{recipient_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_recipient(recipient_id: int, db: Session = Depends(get_db)):
    item = db.get(Recipient, recipient_id)
    if item is None:
        raise HTTPException(404, "Получатель не найден")
    history = db.scalar(select(Loan.id).where(Loan.recipient_id == recipient_id).limit(1))
    if history is not None:
        raise HTTPException(409, "Нельзя удалить получателя: есть история выдач")
    db.delete(item)
    db.commit()
