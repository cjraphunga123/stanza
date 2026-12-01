CREATE TABLE IF NOT EXISTS billing_customers (
  id BIGSERIAL PRIMARY KEY,
  access_token_hash TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  reference TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','past_due','cancelled','failed')),
  paystack_customer_code TEXT,
  paystack_subscription_code TEXT,
  next_payment_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS billing_customers_email_idx ON billing_customers (lower(email));
CREATE INDEX IF NOT EXISTS billing_customers_reference_idx ON billing_customers (reference);