from app.database import SessionLocal
from app.models import User
from app.auth import hash_password

db = SessionLocal()

try:
    admin = db.query(User).filter(
        User.email == "testuser@gmail.com"
    ).first()

    if not admin:
        print("Admin account not found")
    else:
        new_password = input("Enter your new admin password: ")
        admin.password = hash_password(new_password)
        admin.role = "admin"

        db.commit()
        print("Admin password updated successfully!")

finally:
    db.close()