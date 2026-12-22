
from fastapi import FastAPI

app = FastAPI(
    title="Equipment Management API",
    description="Система учёта выдачи оборудования",
    version="1.0.0"
)


@app.get("/")
def home():
    return {
        "message": "Система учёта оборудования работает!"
    }


@app.get("/health")
def health_check():
    return {
        "status": "OK"
    }
