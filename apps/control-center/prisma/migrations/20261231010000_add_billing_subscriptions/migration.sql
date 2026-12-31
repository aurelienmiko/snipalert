CREATE TABLE "billing_subscriptions" (
    "user_id" TEXT NOT NULL,
    "stripe_customer_id" VARCHAR(255) NOT NULL,
    "stripe_subscription_id" VARCHAR(255),
    "status" VARCHAR(30) NOT NULL DEFAULT 'none',
    "current_period_end" TIMESTAMP(6),
    "cancel_at_period_end" BOOLEAN NOT NULL DEFAULT false,
    "granted_premium" BOOLEAN NOT NULL DEFAULT false,
    "fetched_at" TIMESTAMP(6),
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL,
    CONSTRAINT "billing_subscriptions_pkey" PRIMARY KEY ("user_id")
);
CREATE UNIQUE INDEX "billing_subscriptions_stripe_customer_id_key" ON "billing_subscriptions"("stripe_customer_id");
CREATE UNIQUE INDEX "billing_subscriptions_stripe_subscription_id_key" ON "billing_subscriptions"("stripe_subscription_id");
ALTER TABLE "billing_subscriptions" ADD CONSTRAINT "billing_subscriptions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- SnipAlert plans. Limits an admin already chose are left alone.
INSERT INTO "monitor_limits" ("scope", "active_limit", "price_watch_limit", "updated_at")
VALUES ('role:free', 1, NULL, CURRENT_TIMESTAMP), ('role:premium', 20, 20, CURRENT_TIMESTAMP)
ON CONFLICT ("scope") DO UPDATE SET
    "active_limit" = COALESCE("monitor_limits"."active_limit", EXCLUDED."active_limit"),
    "price_watch_limit" = COALESCE("monitor_limits"."price_watch_limit", EXCLUDED."price_watch_limit"),
    "updated_at" = CURRENT_TIMESTAMP;

-- Premium keeps price watches and finance. Tools that need proxies or a linked
-- Vinted account stay with the admin. Policies an admin changed are left alone.
INSERT INTO "feature_policies" ("feature", "enabled", "free_enabled", "premium_enabled", "admin_enabled", "updated_at")
VALUES
    ('price_watch', true, false, true, true, CURRENT_TIMESTAMP),
    ('finance', true, false, true, true, CURRENT_TIMESTAMP),
    ('proxy_groups', true, false, false, true, CURRENT_TIMESTAMP),
    ('free_proxy_pool', true, false, false, true, CURRENT_TIMESTAMP),
    ('vinted_account', true, false, false, true, CURRENT_TIMESTAMP),
    ('your_listings', true, false, false, true, CURRENT_TIMESTAMP),
    ('relist_listings', true, false, false, true, CURRENT_TIMESTAMP),
    ('liked_items', true, false, false, true, CURRENT_TIMESTAMP),
    ('chats', true, false, false, true, CURRENT_TIMESTAMP),
    ('offers', true, false, false, true, CURRENT_TIMESTAMP),
    ('auto_offers', true, false, false, true, CURRENT_TIMESTAMP),
    ('auto_messages', true, false, false, true, CURRENT_TIMESTAMP),
    ('checkout_links', true, false, false, true, CURRENT_TIMESTAMP)
ON CONFLICT ("feature") DO UPDATE SET
    "free_enabled" = "feature_policies"."free_enabled" AND EXCLUDED."free_enabled",
    "premium_enabled" = "feature_policies"."premium_enabled" AND EXCLUDED."premium_enabled",
    "updated_at" = CURRENT_TIMESTAMP
WHERE "feature_policies"."revision" = 1;

-- Market prices and risk hints are part of Premium.
UPDATE "feature_policies" SET "free_enabled" = false, "updated_at" = CURRENT_TIMESTAMP
WHERE "feature" = 'market_signals';
