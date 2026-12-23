from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.database import Base, engine
from backend import models  # noqa: F401 - регистрирует модели в metadata
from backend.routers import equipment, recipients, loans, statistics

@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield

app = FastAPI(
    title="Equipment Management API",
    description="Система учёта выдачи оборудования",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Для локальной разработки; в production ограничить доменами frontend.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(equipment.router)
app.include_router(recipients.router)
app.include_router(loans.router)
app.include_router(statistics.router)

@app.get("/")
def home():
    return {"message": "Система учёта оборудования работает!", "docs": "/docs"}

@app.get("/health")
def health_check():
    return {"status": "OK"}
