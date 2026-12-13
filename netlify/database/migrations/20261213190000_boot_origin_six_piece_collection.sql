-- Owner-approved new six-piece Origin catalogue offer. Existing orders, invoices and payments are not modified.
UPDATE "products" SET
  "price" = 225000000,
  "complete_package_price" = 225000000,
  "package_contents" = '["Boot of Many Colours","Slide of Many Colours","Belt of Many Colours","Bracelet of Many Colours","Purse of Many Colours","Wallet of Many Colours"]'::jsonb,
  "compare_at_price" = NULL,
  "short_description" = 'Six creations. One identity. The complete Origin collection.',
  "full_description" = 'The signature Boot of Many Colours is offered as the six-piece DREAMZ Origin collection: one pair of boots, one pair of slides, one belt, one bracelet, one men''s purse and one wallet. Coordinated in the house''s Many Colours palette. All six products are included in one collection price; no separate accessory charge. This is a presale collection; confirm fit, accessory measurements and production and delivery arrangements with DREAMZ before payment.',
  "delivery_information" = 'Presale collection: production and delivery dates, footwear sizes, belt and bracelet measurements and destination charges are confirmed with DREAMZ before payment. International delivery requires a separate quotation.',
  "updated_at" = now()
WHERE "sku" = 'DFK-FTW-001' AND "currency" = 'NGN';
UPDATE "product_variants" v SET "price" = NULL
FROM "products" p WHERE v."product_id" = p."id" AND p."sku" = 'DFK-FTW-001' AND p."currency" = 'NGN';
