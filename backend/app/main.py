
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, engine
from . import models
from .routes import users, reports, admin

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="RoadWatch API",
    description="AI-Powered Road Damage Reporting System",
    version="1.0.0"
)

# Allow frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Connect API routes
app.include_router(users.router)
app.include_router(reports.router)
app.include_router(admin.router)


@app.get("/")
def home():
    return {
        "message": "Welcome to RoadWatch Backend!"
    }


@app.get("/health")
def health():
    return {
        "status": "Backend is running"
    }
