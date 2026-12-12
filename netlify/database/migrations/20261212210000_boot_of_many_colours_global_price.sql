-- Owner-approved US$1,500 Boot of Many Colours, using the existing house
-- reference of NGN 1,500/USD. Retain existing NGN 40,000 gift package premium.
-- New catalogue sales only; never change accepted orders, payments or quotes.
DO $boot_price$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM "settings" WHERE "key" = 'boot_global_price_20261212') THEN
    INSERT INTO "settings" ("key", "value", "updated_at")
    SELECT 'boot_global_price_20261212',
      jsonb_build_object('applied_at', now(), 'sku', "sku", 'old_price_kobo', "price",
        'old_package_kobo', "complete_package_price", 'old_compare_at_price_kobo', "compare_at_price",
        'new_price_kobo', 225000000, 'new_package_kobo', 229000000, 'planning_ngn_per_usd', 1500), now()
    FROM "products" WHERE "sku" = 'DFK-FTW-001' AND "currency" = 'NGN';
    UPDATE "product_variants" v SET "price" = NULL
    FROM "products" p WHERE v."product_id" = p."id" AND p."sku" = 'DFK-FTW-001' AND p."currency" = 'NGN';
    UPDATE "products" SET "price" = 225000000,
      "complete_package_price" = CASE WHEN "complete_package_price" IS NULL THEN NULL ELSE 229000000 END,
      "compare_at_price" = NULL, "updated_at" = now()
    WHERE "sku" = 'DFK-FTW-001' AND "currency" = 'NGN';
  END IF;
END
$boot_price$;
