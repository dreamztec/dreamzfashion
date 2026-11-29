-- Owner-confirmed fulfillment: Mr Braimoh's VIII White Series has been delivered.
-- Recorded on 29 Nov 2026; exact physical handover date was NOT supplied.
-- This updates production/fulfillment only. Do not change invoices,
-- previous deposit, balance due, checkout or Paystack payment status.
-- Preserve old scheduled 26 Nov date in the historical order timeline.
-- Replaying this migration will not create duplicate delivery events.

UPDATE "orders"
SET
  "status" = 'delivered',
  "timeline" = COALESCE("timeline", '[]'::jsonb) || jsonb_build_array(
    jsonb_build_object(
      'status', 'delivered',
      'at', now(),
      'note', 'DREAMZ confirmed the eight-item collection was delivered. Actual handover date not provided.'
    )
  ),
  "updated_at" = now()
WHERE "order_number" = 'DFK-BRA-261112-VIII'
  AND "status" NOT IN ('delivered','completed','cancelled');
--> statement-breakpoint

UPDATE "settings"
SET
  "value" = "value" || jsonb_build_object(
    'progressPercent', 100,
    'deliveryDate', NULL,
    'deliveryLabel', 'Delivered · date not recorded',
    'publicNote', 'Your eight-piece VIII White Series has been delivered. Thank you for trusting DREAMZ Fashion to craft your dream outfit.',
    'itemStatuses', jsonb_build_object(
      'VIII-01','Delivered',
      'VIII-02','Delivered',
      'VIII-03','Delivered',
      'VIII-04','Delivered',
      'VIII-05','Delivered',
      'VIII-06','Delivered',
      'VIII-07','Delivered',
      'VIII-08','Delivered'
    ),
    'updatedAt', now()
  ),
  "updated_at" = now()
WHERE "key" = 'shared_order:DFK-BRA-261112-VIII'
  AND COALESCE("value"->>'progressPercent','') <> '100';
--> statement-breakpoint

INSERT INTO "order_events" ("order_id","status","note")
SELECT "id",'delivered',
  'DREAMZ confirmed the VIII White Series was delivered. Exact handover date not provided; this is the status-update record.'
FROM "orders"
WHERE "order_number" = 'DFK-BRA-261112-VIII'
AND NOT EXISTS (
  SELECT 1 FROM "order_events" e
  WHERE e."order_id"="orders"."id"
    AND e."status"='delivered'
);
