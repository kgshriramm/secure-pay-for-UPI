from __future__ import annotations

import argparse
import random
import sys
from collections import Counter
from dataclasses import dataclass, field
from datetime import UTC, datetime, timedelta
from pathlib import Path
from uuid import uuid4
from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parent.parent
load_dotenv(ROOT / 'backend' / '.env')
sys.path.insert(0, str(ROOT / "backend"))

from app.agents.fraud import evaluate_fraud  # noqa: E402
from app.core.settings import get_settings  # noqa: E402
from app.db.models import IdempotencyKey, RiskDecision, RiskEvent, TransactionRecord  # noqa: E402
from app.db.session import db_session, init_db, is_db_configured  # noqa: E402
from app.models.schemas import FraudSignalInput  # noqa: E402


@dataclass
class UserProfile:
    user_id: str
    payer_upi_id: str
    baseline_amount: float
    active_start_hour: int
    active_end_hour: int
    known_payees: list[str] = field(default_factory=list)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Seed synthetic fintech transactions")
    parser.add_argument("--users", type=int, default=300, help="Number of synthetic users")
    parser.add_argument("--tx", type=int, default=10000, help="Total transactions")
    parser.add_argument("--fraud-ratio", type=float, default=0.12, help="Fraud ratio (0-1)")
    parser.add_argument("--batch-size", type=int, default=500, help="Batch size for inserts")
    parser.add_argument("--seed", type=int, default=42, help="Random seed")
    parser.add_argument("--reset", action="store_true", help="Truncate existing data first")
    return parser.parse_args()


def generate_user_profiles(user_count: int, merchant_ids: list[str]) -> list[UserProfile]:
    profiles: list[UserProfile] = []
    for idx in range(user_count):
        user_id = f"synthetic-user-{idx + 1:04d}"
        payer_upi = f"user{idx + 1:04d}@oksbi"
        baseline_amount = random.uniform(250, 4500)
        active_start = random.choice([7, 8, 9, 10])
        active_end = random.choice([20, 21, 22, 23])

        known_merchants = random.sample(merchant_ids, k=min(4, len(merchant_ids)))
        known_personal = [f"friend{idx + 1}_{j}@oksbi" for j in range(1, 5)]

        profiles.append(
            UserProfile(
                user_id=user_id,
                payer_upi_id=payer_upi,
                baseline_amount=baseline_amount,
                active_start_hour=active_start,
                active_end_hour=active_end,
                known_payees=known_merchants + known_personal,
            )
        )
    return profiles


def random_time_within(days_back: int = 60) -> datetime:
    now = datetime.now(UTC)
    offset_minutes = random.randint(0, days_back * 24 * 60)
    return now - timedelta(minutes=offset_minutes)


def decide_state_from_score(score: int) -> tuple[str, str]:
    if score <= 30:
        return "allow", "settled"
    if score <= 60:
        return "step_up", "step_up_required"
    if score <= 80:
        return "hold", "on_hold"
    return "block", "blocked"


def build_transaction_rows(
    tx_count: int,
    fraud_ratio: float,
    profiles: list[UserProfile],
    merchant_ids: list[str],
    trusted_domains: list[str],
    suspicious_keywords: list[str],
) -> tuple[list[TransactionRecord], list[RiskEvent], list[RiskDecision], list[IdempotencyKey], Counter, Counter]:
    seen_payees: dict[str, set[str]] = {p.user_id: set() for p in profiles}

    tx_rows: list[TransactionRecord] = []
    event_rows: list[RiskEvent] = []
    decision_rows: list[RiskDecision] = []
    idem_rows: list[IdempotencyKey] = []

    action_counts: Counter = Counter()
    state_counts: Counter = Counter()

    suspicious_keywords = [k.strip().lower() for k in suspicious_keywords if k.strip()]

    for _ in range(tx_count):
        profile = random.choice(profiles)
        is_fraud = random.random() < fraud_ratio
        initiated_at = random_time_within(60)

        if is_fraud:
            payee_type = random.choice(["unknown", "personal"])
            if payee_type == "unknown":
                payee_upi = f"unknown{random.randint(1000, 9999)}@oksbi"
            else:
                payee_upi = f"scam{random.randint(1000, 9999)}@oksbi"
            amount = max(25000, profile.baseline_amount * random.uniform(4.5, 14.0))
            call_active = random.random() < 0.6
            suspicious_note = random.random() < 0.7
            untrusted_source = random.random() < 0.7
            unusual_time = random.random() < 0.5
            rapid_retries = random.random() < 0.4
            merchant_verified = False
            note = random.choice([
                "urgent refund",
                "kyc update",
                "otp verification",
                "account unblock",
                "claim prize",
            ])
            source_url = "https://fakeupi-pay.com/pay" if untrusted_source else "https://upi.mybank.com/pay"
        else:
            if random.random() < 0.82 and profile.known_payees:
                payee_upi = random.choice(profile.known_payees)
            else:
                payee_upi = random.choice(merchant_ids) if random.random() < 0.5 else f"new{random.randint(1000,9999)}@oksbi"

            payee_type = "merchant" if payee_upi in merchant_ids else "personal"
            amount = max(10, profile.baseline_amount * random.uniform(0.35, 1.9))
            call_active = False
            suspicious_note = random.random() < 0.03
            untrusted_source = random.random() < 0.02
            unusual_time = not (profile.active_start_hour <= initiated_at.hour <= profile.active_end_hour)
            rapid_retries = random.random() < 0.03
            merchant_verified = payee_upi in merchant_ids
            note = random.choice(["grocery", "rent", "dinner", "fuel", "salary", "subscription"])
            source_url = "https://upi.mybank.com/pay" if not untrusted_source else "https://fakeupi-pay.com/pay"

        new_payee = payee_upi not in seen_payees[profile.user_id]
        seen_payees[profile.user_id].add(payee_upi)
        high_amount = amount >= (profile.baseline_amount * 2.5)

        if suspicious_note:
            suspicious_note = any(keyword in note.lower() for keyword in suspicious_keywords) or suspicious_note

        fraud_result = evaluate_fraud(
            FraudSignalInput(
                user_id=profile.user_id,
                merchant_name=payee_upi,
                amount=float(round(amount, 2)),
                timestamp=initiated_at,
                is_new_merchant=new_payee,
                high_amount_vs_user_baseline=high_amount,
                unusual_hour=unusual_time,
                suspicious_note=suspicious_note,
                call_active=call_active,
                source_url=source_url,
                untrusted_source_link=untrusted_source,
                repeated_attempts=3 if rapid_retries else 1,
                rapid_retries=rapid_retries,
                payee_type=payee_type,
                merchant_verified=merchant_verified,
            ),
            trusted_domains=trusted_domains,
        )

        action, state = decide_state_from_score(fraud_result.risk_score)
        action_counts[action] += 1
        state_counts[state] += 1

        tx_id = str(uuid4())
        tx_rows.append(
            TransactionRecord(
                transaction_id=tx_id,
                user_id=profile.user_id,
                state=state,
                amount=float(round(amount, 2)),
                payer_upi_id=profile.payer_upi_id,
                payee_upi_id=payee_upi,
                payee_type=payee_type,
                is_merchant=payee_type == "merchant",
                source_url=source_url,
                note=note,
                initiated_at=initiated_at,
                updated_at=initiated_at,
            )
        )

        event_rows.append(
            RiskEvent(
                transaction_id=tx_id,
                new_payee=new_payee,
                high_amount_vs_user_baseline=high_amount,
                unusual_time=unusual_time,
                suspicious_note=suspicious_note,
                call_active=call_active,
                untrusted_source_link=untrusted_source,
                rapid_retries=rapid_retries,
                payee_type=payee_type,
            )
        )

        decision_rows.append(
            RiskDecision(
                transaction_id=tx_id,
                risk_score=fraud_result.risk_score,
                risk_status=fraud_result.status,
                action=action,
                reasons=fraud_result.reasons,
                recommended_action=fraud_result.recommended_action,
            )
        )

        idem_rows.append(
            IdempotencyKey(
                user_id=profile.user_id,
                idempotency_key=f"seed-{uuid4()}",
                transaction_id=tx_id,
            )
        )

    return tx_rows, event_rows, decision_rows, idem_rows, action_counts, state_counts


def truncate_transaction_tables() -> None:
    from sqlalchemy import text

    with db_session() as session:
        session.execute(text("TRUNCATE TABLE idempotency_keys, risk_decisions, risk_events, transactions CASCADE"))


def insert_in_batches(
    tx_rows: list[TransactionRecord],
    event_rows: list[RiskEvent],
    decision_rows: list[RiskDecision],
    idem_rows: list[IdempotencyKey],
    batch_size: int,
) -> None:
    total = len(tx_rows)
    for start in range(0, total, batch_size):
        end = min(start + batch_size, total)
        with db_session() as session:
            session.add_all(tx_rows[start:end])
            session.flush()
            session.add_all(event_rows[start:end])
            session.add_all(decision_rows[start:end])
            session.add_all(idem_rows[start:end])


def main() -> None:
    args = parse_args()
    random.seed(args.seed)

    settings = get_settings()
    if not is_db_configured():
        raise RuntimeError("Database not configured. Set DATABASE_URL or DB_* in backend/.env")

    init_db()

    if args.reset:
        truncate_transaction_tables()

    verified_merchants = list({m.strip().lower() for m in settings.verified_merchant_upi_ids if m.strip()})
    synthetic_merchants = [f"merchant{idx:03d}@okicici" for idx in range(1, 151)]
    merchant_ids = list(dict.fromkeys(verified_merchants + synthetic_merchants))

    profiles = generate_user_profiles(args.users, merchant_ids)

    tx_rows, event_rows, decision_rows, idem_rows, action_counts, state_counts = build_transaction_rows(
        tx_count=args.tx,
        fraud_ratio=args.fraud_ratio,
        profiles=profiles,
        merchant_ids=merchant_ids,
        trusted_domains=settings.trusted_payment_domains,
        suspicious_keywords=settings.suspicious_note_keywords,
    )

    insert_in_batches(tx_rows, event_rows, decision_rows, idem_rows, args.batch_size)

    print("\nSynthetic seed completed")
    print(f"users: {args.users}")
    print(f"transactions: {args.tx}")
    print(f"fraud_ratio_target: {args.fraud_ratio:.2f}")
    print(f"actions: {dict(action_counts)}")
    print(f"states: {dict(state_counts)}")


if __name__ == "__main__":
    main()

