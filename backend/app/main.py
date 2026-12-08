
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, engine, SessionLocal
from . import models
from .models import User
from .schemas import UserCreate
from .auth import hash_password
from .routes import users, reports, admin


# Create database tables
Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="RoadWatch API",
    description="AI-Powered Road Damage Reporting System",
    version="1.0.0"
)


# Create or promote admin account
def create_admin_account():
    admin_email = os.getenv("ADMIN_EMAIL")
    admin_password = os.getenv("ADMIN_PASSWORD")
    admin_name = os.getenv("ADMIN_NAME", "RoadWatch Admin")

    if not admin_email or not admin_password:
        print("Admin credentials are missing.")
        return

    # Validate admin details using Pydantic
    admin_data = UserCreate(
        name=admin_name,
        email=admin_email,
        password=admin_password
    )

    db = SessionLocal()

    try:
        existing_admin = db.query(User).filter(
            User.email == str(admin_data.email)
        ).first()

        if existing_admin:
            existing_admin.name = admin_data.name
            existing_admin.role = "admin"
            existing_admin.password = hash_password(
                admin_data.password
            )

            print("Existing account promoted to admin.")

        else:
            new_admin = User(
                name=admin_data.name,
                email=str(admin_data.email),
                password=hash_password(admin_data.password),
                role="admin"
            )

            db.add(new_admin)
            print("New admin account created.")

        db.commit()

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


@app.on_event("startup")
def startup_event():
    create_admin_account()


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        "http://localhost:5175"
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
