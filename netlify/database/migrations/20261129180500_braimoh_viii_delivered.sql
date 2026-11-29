-- Owner-confirmed delivery of Mr Braimoh's eight-piece VIII White Series.
-- As of 29 November 2026 the owner has confirmed the order was DELIVERED.
-- The actual handover date was not supplied; do not claim 26 or 29 Nov as
-- the actual delivery date. "Confirmed on" means when the owner notified us.
-- Preserve the paid amount, remaining balance, product snapshots and private
-- token. Idempotent: do not create duplicate events on replay.

UPDATE "orders"
SET "status" = 'delivered',
    "updated_at" = now()
WHERE "order_number" = 'DFK-BRA-261112-VIII'
  AND "status" NOT IN ('delivered','completed','cancelled');
--> statement-breakpoint

UPDATE "settings"
SET "value" = "value" || jsonb_build_object(
  'progressPercent', 100,
  'deliveryLabel', 'Delivered — confirmed by DREAMZ',
  'publicNote', 'Your VIII White Series (all eight selected pairs) has been delivered. Thank you for choosing DREAMZ Fashion. We would love to hear your feedback.',
  'updatedAt', now()
),
"updated_at" = now()
WHERE "key" = 'shared_order:DFK-BRA-261112-VIII'
  AND COALESCE("value"->>'progressPercent', '') <> '100';
--> statement-breakpoint

INSERT INTO "order_events" ("order_id","status","note")
SELECT o."id", 'delivered',
  'DREAMZ owner confirmed delivery of the VIII White Series on 29 November 2026. Actual handover date not provided. All eight selected pairs are reported delivered; payment balance is unchanged.'
FROM "orders" o
WHERE o."order_number" = 'DFK-BRA-261112-VIII'
AND o."status" IN ('delivered','completed')
AND NOT EXISTS (
 SELECT 1 FROM "order_events" e
 WHERE e."order_id" = o."id"
   AND e."status" = 'delivered'
   AND e."note" LIKE 'DREAMZ owner confirmed delivery of the VIII White Series%'
);
