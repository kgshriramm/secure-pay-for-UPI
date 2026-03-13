# Scripts

## Synthetic Seeder

From `D:\UPI-SCAM`:

```bash
python scripts/seed_synthetic.py --users 300 --tx 10000 --fraud-ratio 0.12 --batch-size 500 --reset
```

Parameters:

- `--users` synthetic users count
- `--tx` total transactions to generate
- `--fraud-ratio` simulated fraud share (0-1)
- `--batch-size` DB insert batch size
- `--reset` truncates transaction/risk tables before seeding

## Manual Reset SQL

Use `scripts/reset_demo_data.sql` in Supabase SQL editor when needed.
