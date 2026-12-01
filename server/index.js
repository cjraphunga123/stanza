import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import pg from "pg";
import crypto from "node:crypto";

const { Pool } = pg;
const app = express();
const port = Number(process.env.PORT || 10000);
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : undefined });
const required = ["DATABASE_URL", "PAYSTACK_SECRET_KEY", "PAYSTACK_PLAN_CODE", "APP_BASE_URL"];
for (const key of required) if (!process.env[key]) console.warn("Missing required environment variable:", key);
app.use(helmet());
app.use(cors({ origin: (process.env.ALLOWED_ORIGINS || process.env.APP_BASE_URL || "").split(",").map(x => x.trim()).filter(Boolean) }));
app.use("/api/billing/webhook", express.raw({ type: "application/json", limit: "1mb" }));
app.use(express.json({ limit: "32kb" }));
app.use("/api/billing", rateLimit({ windowMs: 60_000, limit: 20, standardHeaders: true, legacyHeaders: false }));

const hash = value => crypto.createHash("sha256").update(value).digest("hex");
const safeEqual = (a, b) => { const x = Buffer.from(a || ""), y = Buffer.from(b || ""); return x.length === y.length && crypto.timingSafeEqual(x, y); };
async function paystack(path, options = {}) {
  const response = await fetch("https://api.paystack.co" + path, {
    ...options,
    headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`, "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || !body.status) throw new Error(body.message || "Paystack request failed");
  return body.data;
}
async function ensureSchema() {
  // Dedicated namespace: never create or modify billing objects in the shared default schema.
  await pool.query("CREATE SCHEMA IF NOT EXISTS voicetype");
  await pool.query(`CREATE TABLE IF NOT EXISTS voicetype.billing_customers (
    id BIGSERIAL PRIMARY KEY, access_token_hash TEXT NOT NULL UNIQUE, email TEXT NOT NULL,
    reference TEXT NOT NULL UNIQUE, status TEXT NOT NULL DEFAULT 'pending'
      CHECK (status IN ('pending','active','past_due','cancelled','failed')),
    paystack_customer_code TEXT, paystack_subscription_code TEXT, next_payment_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
  await pool.query("CREATE INDEX IF NOT EXISTS billing_customers_email_idx ON voicetype.billing_customers (lower(email))");
  await pool.query("CREATE INDEX IF NOT EXISTS billing_customers_reference_idx ON voicetype.billing_customers (reference)");
}
app.get("/health", (_req, res) => res.json({ ok: true, service: "voicetype-word-billing" }));
app.get("/api/billing/config", (_req, res) => res.json({ price: 4999, currency: "ZAR", interval: "monthly", name: "VoiceType Word Premium" }));

app.post("/api/billing/checkout", async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) return res.status(400).json({ error: "Enter a valid email address." });
    const token = crypto.randomBytes(32).toString("base64url");
    const reference = "vtw_" + crypto.randomUUID().replaceAll("-", "");
    const tokenHash = hash(token);
    await pool.query("INSERT INTO voicetype.billing_customers (access_token_hash,email,reference,status) VALUES ($1,$2,$3,'pending')", [tokenHash,email,reference]);
    const data = await paystack("/transaction/initialize", { method: "POST", body: JSON.stringify({
      email, amount: 4999, currency: "ZAR", plan: process.env.PAYSTACK_PLAN_CODE,
      reference, callback_url: process.env.APP_BASE_URL.replace(/\\/$/, "") + "/?billing=return",
      metadata: { product: "VoiceType Word Premium", interval: "monthly", amount_zar: "49.99" }
    }) });
    res.json({ authorizationUrl: data.authorization_url, accessToken: token, reference });
  } catch (error) {
    console.error("Checkout initialization failed:", error.message);
    res.status(502).json({ error: "Unable to start checkout. Please try again later." });
  }
});

app.get("/api/billing/status", async (req, res) => {
  try {
    const token = String(req.get("authorization") || "").replace(/^Bearer\\s+/i, "");
    if (token.length < 32) return res.status(401).json({ error: "A valid billing access token is required." });
    const result = await pool.query("SELECT status,next_payment_date FROM voicetype.billing_customers WHERE access_token_hash=$1 LIMIT 1", [hash(token)]);
    if (!result.rowCount) return res.status(404).json({ status: "not_found" });
    res.set("Cache-Control", "no-store").json({ status: result.rows[0].status, nextPaymentDate: result.rows[0].next_payment_date });
  } catch (error) {
    console.error("Status lookup failed:", error.message);
    res.status(500).json({ error: "Unable to check subscription status." });
  }
});

app.post("/api/billing/webhook", async (req, res) => {
  const signature = req.get("x-paystack-signature") || "";
  const expected = crypto.createHmac("sha512", process.env.PAYSTACK_SECRET_KEY || "").update(req.body).digest("hex");
  if (!safeEqual(signature, expected)) return res.sendStatus(401);
  let event;
  try { event = JSON.parse(req.body.toString("utf8")); } catch { return res.sendStatus(400); }
  try {
    const data = event.data || {};
    if (event.event === "charge.success" && data.reference) {
      const verified = await paystack("/transaction/verify/" + encodeURIComponent(data.reference));
      if (verified.status === "success" && verified.currency === "ZAR" && verified.amount === 4999) {
        await pool.query("UPDATE voicetype.billing_customers SET status='active',paystack_customer_code=$2,updated_at=NOW() WHERE reference=$1", [data.reference, verified.customer?.customer_code || null]);
      }
    } else if (event.event === "subscription.create" && data.subscription_code) {
      // Link the subscription only to the customer identified by the Paystack customer code.
      const customerCode = data.customer?.customer_code;
      if (customerCode) {
        await pool.query("UPDATE voicetype.billing_customers SET paystack_subscription_code=$1,next_payment_date=$3,updated_at=NOW() WHERE reference=(SELECT reference FROM voicetype.billing_customers WHERE paystack_customer_code=$2 ORDER BY created_at DESC LIMIT 1)",
          [data.subscription_code, customerCode, data.next_payment_date || null]);
      }
    } else if (event.event === "invoice.payment_failed" && data.subscription?.subscription_code) {
      await pool.query("UPDATE voicetype.billing_customers SET status='past_due',updated_at=NOW() WHERE paystack_subscription_code=$1 AND status='active'", [data.subscription.subscription_code]);
    } else if (event.event === "subscription.disable" && data.subscription_code) {
      await pool.query("UPDATE voicetype.billing_customers SET status='cancelled',updated_at=NOW() WHERE paystack_subscription_code=$1", [data.subscription_code]);
    }
    res.sendStatus(200);
  } catch (error) {
    console.error("Webhook processing failed:", error.message);
    res.sendStatus(500);
  }
});

app.listen(port, async () => {
  try { await ensureSchema(); console.log("VoiceType billing API listening on", port); }
  catch (error) { console.error("Database initialization failed:", error.message); process.exit(1); }
});
