
import os
import uuid

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import Optional

from ..database import get_db
from ..models import Report, User
from ..schemas import ReportOut
from ..auth import get_current_user, get_optional_current_user

router = APIRouter(prefix="/reports", tags=["Reports"])

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


# CREATE REPORT
# Login is optional. Guests can also submit reports.
@router.post("/", response_model=ReportOut)
def create_report(
    description: str = Form(...),
    latitude: float = Form(...),
    longitude: float = Form(...),
    image: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_user)
):
    # Validate image type
    if image.content_type not in ["image/jpeg", "image/png"]:
        raise HTTPException(
            status_code=400,
            detail="Only JPG and PNG images are allowed"
        )

    # Validate image extension
    extension = os.path.splitext(image.filename or "")[1].lower()

    if extension not in [".jpg", ".jpeg", ".png"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid image extension"
        )

    filename = f"{uuid.uuid4()}{extension}"
    file_path = os.path.join(UPLOAD_DIR, filename)

    try:
        # Save uploaded image
        with open(file_path, "wb") as buffer:
            buffer.write(image.file.read())

        # Create report
        new_report = Report(
            user_id=current_user.id if current_user else None,
            description=description,
            image_path=file_path,
            latitude=latitude,
            longitude=longitude,
            status="Pending"
        )

        db.add(new_report)
        db.commit()
        db.refresh(new_report)

        return new_report

    except Exception:
        db.rollback()

        if os.path.exists(file_path):
            os.remove(file_path)

        raise HTTPException(
            status_code=500,
            detail="Failed to save report"
        )

    finally:
        image.file.close()


# GET REPORTS OF LOGGED-IN CITIZEN
@router.get("/my", response_model=list[ReportOut])
def get_my_reports(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Report).filter(
        Report.user_id == current_user.id
    ).order_by(Report.id.desc()).all()
