-- Reset demo transaction-related data
TRUNCATE TABLE idempotency_keys, risk_decisions, risk_events, transactions CASCADE;
