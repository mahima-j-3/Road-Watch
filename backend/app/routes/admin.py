
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Report, User
from ..schemas import ReportOut, StatusUpdate
from ..auth import admin_only

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/reports", response_model=list[ReportOut])
def get_all_reports(
    db: Session = Depends(get_db),
    current_admin: User = Depends(admin_only)
):
    return db.query(Report).order_by(
        Report.id.desc()
    ).all()


@router.patch("/reports/{report_id}/status")
def update_report_status(
    report_id: int,
    status_data: StatusUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(admin_only)
):
    allowed_statuses = [
        "Pending", "Verified", "Rejected", "Resolved"
    ]

    if status_data.status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid report status"
        )

    report = db.query(Report).filter(
        Report.id == report_id
    ).first()

    if not report:
        raise HTTPException(
            status_code=404,
            detail="Report not found"
        )

    report.status = status_data.status
    db.commit()
    db.refresh(report)

    return {
        "message": "Report status updated successfully",
        "report": report
    }
