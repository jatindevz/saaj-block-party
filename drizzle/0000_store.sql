CREATE TABLE IF NOT EXISTS demo_orders (
  owner TEXT NOT NULL,
  id TEXT NOT NULL,
  created INTEGER NOT NULL,
  items TEXT NOT NULL,
  delivery TEXT NOT NULL,
  total INTEGER NOT NULL,
  cancelled INTEGER,
  PRIMARY KEY (owner, id)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS orders_by_customer ON demo_orders(owner, created DESC);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS wishlist (
  owner TEXT NOT NULL,
  product TEXT NOT NULL,
  saved INTEGER NOT NULL,
  PRIMARY KEY (owner, product)
);
