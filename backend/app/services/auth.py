from __future__ import annotations

import hashlib
import re
import secrets
from datetime import datetime, timedelta, timezone
from uuid import uuid4

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models import AuthSession, AuthUser
from app.models.schemas import (
    AuthLoginRequest,
    AuthLogoutRequest,
    AuthMessageResponse,
    AuthSessionResponse,
    AuthSignupRequest,
    AuthUserInfo,
)

PHONE_RE = re.compile(r"^\+?[0-9]{10,15}$")
PIN_RE = re.compile(r"^[0-9]{4,8}$")
SESSION_TTL_HOURS = 24


class AuthService:
    def signup(self, session: Session, payload: AuthSignupRequest) -> AuthSessionResponse:
        phone = _normalize_phone(payload.phone_number)
        _validate_phone(phone)
        _validate_pin(payload.pin)

        if payload.pin != payload.confirm_pin:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="PIN and confirm PIN do not match.")

        existing = session.scalar(select(AuthUser).where(AuthUser.phone_number == phone))
        if existing:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Phone number already registered. Please log in.")

        salt = secrets.token_hex(16)
        pin_hash = _hash_pin(payload.pin, salt)

        user = AuthUser(
            user_id=f"usr-{uuid4().hex[:12]}",
            full_name=payload.full_name.strip(),
            phone_number=phone,
            pin_hash=pin_hash,
            pin_salt=salt,
        )
        session.add(user)
        session.flush()

        return _create_session(session, user)

    def login(self, session: Session, payload: AuthLoginRequest) -> AuthSessionResponse:
        phone = _normalize_phone(payload.phone_number)
        _validate_phone(phone)
        _validate_pin(payload.pin)

        user = session.scalar(select(AuthUser).where(AuthUser.phone_number == phone))
        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found. Please sign up first.")

        candidate_hash = _hash_pin(payload.pin, user.pin_salt)
        if candidate_hash != user.pin_hash:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid phone number or PIN.")

        user.last_login_at = datetime.now(timezone.utc)
        session.add(user)

        return _create_session(session, user)

    def logout(self, session: Session, payload: AuthLogoutRequest) -> AuthMessageResponse:
        token = payload.access_token.strip()
        row = session.scalar(select(AuthSession).where(AuthSession.session_token == token))
        if not row:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found.")

        row.revoked = True
        row.expires_at = datetime.now(timezone.utc)
        session.add(row)
        return AuthMessageResponse(message="Signed out successfully.")


def _normalize_phone(phone: str) -> str:
    return re.sub(r"[\s\-()]", "", phone)


def _validate_phone(phone: str) -> None:
    if not PHONE_RE.match(phone):
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Enter a valid phone number.")


def _validate_pin(pin: str) -> None:
    if not PIN_RE.match(pin):
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="PIN must be 4 to 8 digits.")


def _hash_pin(pin: str, salt: str) -> str:
    raw = f"{salt}:{pin}".encode("utf-8")
    return hashlib.sha256(raw).hexdigest()


def _create_session(session: Session, user: AuthUser) -> AuthSessionResponse:
    token = secrets.token_urlsafe(32)
    expires_at = datetime.now(timezone.utc) + timedelta(hours=SESSION_TTL_HOURS)
    session.add(AuthSession(session_token=token, user_id=user.user_id, expires_at=expires_at, revoked=False))
    session.flush()

    return AuthSessionResponse(
        access_token=token,
        token_type="bearer",
        user=AuthUserInfo(user_id=user.user_id, full_name=user.full_name, phone_number=user.phone_number),
    )
