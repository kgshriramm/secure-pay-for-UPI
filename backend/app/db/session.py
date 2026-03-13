from contextlib import contextmanager
from typing import Generator

from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session, sessionmaker

from app.core.settings import get_settings
from app.db.models import Base

settings = get_settings()

# Supabase pooler (pgBouncer) can raise DuplicatePreparedStatement with psycopg defaults.
# Disable server-side prepared statements for compatibility.
engine = (
    create_engine(
        settings.resolved_database_url,
        pool_pre_ping=True,
        connect_args={"prepare_threshold": None},
    )
    if settings.resolved_database_url
    else None
)
SessionLocal = (
    sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)
    if engine
    else None
)


def is_db_configured() -> bool:
    return engine is not None and SessionLocal is not None


def init_db() -> None:
    if not is_db_configured():
        return

    with engine.begin() as conn:
        conn.execute(text("CREATE EXTENSION IF NOT EXISTS vector"))
        conn.execute(text("ALTER TABLE IF EXISTS auth_users ADD COLUMN IF NOT EXISTS pin_hash VARCHAR(256)"))
        conn.execute(text("ALTER TABLE IF EXISTS auth_users ADD COLUMN IF NOT EXISTS pin_salt VARCHAR(128)"))
    Base.metadata.create_all(bind=engine)


@contextmanager
def db_session() -> Generator[Session, None, None]:
    if not SessionLocal:
        raise RuntimeError("Database is not configured. Set DATABASE_URL or DB_* variables.")

    session = SessionLocal()
    try:
        yield session
        session.commit()
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()

