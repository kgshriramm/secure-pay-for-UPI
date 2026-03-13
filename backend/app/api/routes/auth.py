from fastapi import APIRouter

from app.db.session import db_session
from app.models.schemas import AuthLoginRequest, AuthLogoutRequest, AuthMessageResponse, AuthSessionResponse, AuthSignupRequest
from app.services.auth import AuthService

router = APIRouter(prefix="/auth", tags=["auth"])
service = AuthService()


@router.post("/signup", response_model=AuthSessionResponse)
def signup(payload: AuthSignupRequest) -> AuthSessionResponse:
    with db_session() as session:
        return service.signup(session, payload)


@router.post("/login", response_model=AuthSessionResponse)
def login(payload: AuthLoginRequest) -> AuthSessionResponse:
    with db_session() as session:
        return service.login(session, payload)


@router.post("/logout", response_model=AuthMessageResponse)
def logout(payload: AuthLogoutRequest) -> AuthMessageResponse:
    with db_session() as session:
        return service.logout(session, payload)
