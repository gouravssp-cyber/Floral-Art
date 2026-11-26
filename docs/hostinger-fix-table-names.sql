-- ONE-TIME FIX for the Hostinger database (run in phpMyAdmin → your database → SQL tab).
--
-- Why: the database was imported from Windows/XAMPP, which stores table names in lowercase.
-- Hostinger's MySQL runs on Linux, where table names are case-sensitive, so Prisma can't find
-- `User`, `Order`, … and every page fails with a 500 error.
-- This renames each table to the exact name the app uses. Data, keys and foreign keys are kept.
-- Safe to run once. If a line errors with "table doesn't exist", that table is already correct —
-- remove that pair and run the rest.

RENAME TABLE
  `user` TO `User`,
  `passwordresettoken` TO `PasswordResetToken`,
  `setting` TO `Setting`,
  `seometa` TO `SeoMeta`,
  `routeseo` TO `RouteSeo`,
  `page` TO `Page`,
  `blogpost` TO `BlogPost`,
  `redirect` TO `Redirect`,
  `banner` TO `Banner`,
  `invoicecounter` TO `InvoiceCounter`,
  `account` TO `Account`,
  `session` TO `Session`,
  `verificationtoken` TO `VerificationToken`,
  `address` TO `Address`,
  `category` TO `Category`,
  `product` TO `Product`,
  `productimage` TO `ProductImage`,
  `productvariant` TO `ProductVariant`,
  `pricetier` TO `PriceTier`,
  `inventorybatch` TO `InventoryBatch`,
  `cartitem` TO `CartItem`,
  `deliveryzone` TO `DeliveryZone`,
  `deliveryslot` TO `DeliverySlot`,
  `blackoutdate` TO `BlackoutDate`,
  `coupon` TO `Coupon`,
  `review` TO `Review`,
  `customorderrequest` TO `CustomOrderRequest`,
  `order` TO `Order`,
  `orderitem` TO `OrderItem`,
  `payment` TO `Payment`,
  `paymentevent` TO `PaymentEvent`,
  `orderstatushistory` TO `OrderStatusHistory`;

-- Check: these should now all show capitalised names.
SHOW TABLES;
