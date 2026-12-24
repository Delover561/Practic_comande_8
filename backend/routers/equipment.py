from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.models import Equipment, Loan
from backend.schemas import EquipmentCreate, EquipmentRead, EquipmentUpdate

router = APIRouter(prefix="/equipment", tags=["Оборудование"])

def _serialize(item, db):
    result = EquipmentRead.model_validate(item)
    result.is_issued = db.scalar(select(Loan.id).where(
        Loan.equipment_id == item.id, Loan.returned_at.is_(None)
    )) is not None
    return result

@router.post("", response_model=EquipmentRead, status_code=status.HTTP_201_CREATED)
def create_equipment(payload: EquipmentCreate, db: Session = Depends(get_db)):
    item = Equipment(**payload.model_dump())
    db.add(item)
    try:
        db.commit()
        db.refresh(item)
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Инвентарный номер уже существует")
    return _serialize(item, db)

@router.get("", response_model=list[EquipmentRead])
def list_equipment(db: Session = Depends(get_db)):
    return [_serialize(x, db) for x in db.scalars(select(Equipment).order_by(Equipment.id)).all()]

@router.get("/{equipment_id}", response_model=EquipmentRead)
def get_equipment(equipment_id: int, db: Session = Depends(get_db)):
    item = db.get(Equipment, equipment_id)
    if item is None:
        raise HTTPException(404, "Оборудование не найдено")
    return _serialize(item, db)

@router.patch("/{equipment_id}", response_model=EquipmentRead)
def update_equipment(equipment_id: int, payload: EquipmentUpdate, db: Session = Depends(get_db)):
    item = db.get(Equipment, equipment_id)
    if item is None:
        raise HTTPException(404, "Оборудование не найдено")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(item, key, value)
    try:
        db.commit()
        db.refresh(item)
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Инвентарный номер уже существует")
    return _serialize(item, db)

@router.delete("/{equipment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_equipment(equipment_id: int, db: Session = Depends(get_db)):
    item = db.get(Equipment, equipment_id)
    if item is None:
        raise HTTPException(404, "Оборудование не найдено")
    history = db.scalar(select(Loan.id).where(Loan.equipment_id == equipment_id).limit(1))
    if history is not None:
        raise HTTPException(409, "Нельзя удалить оборудование: есть история выдач")
    db.delete(item)
    db.commit()
