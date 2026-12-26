CREATE TABLE IF NOT EXISTS admin_users (
  id uuid PRIMARY KEY,
  username text NOT NULL,
  email text NOT NULL,
  password_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_login_at timestamptz
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS admin_users_username_idx ON admin_users (username);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS admin_users_email_idx ON admin_users (email);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS sessions (
  id text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions (user_id);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS login_attempts (
  key text PRIMARY KEY,
  attempts integer NOT NULL DEFAULT 0,
  locked_until timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY,
  slug text NOT NULL,
  name_en text NOT NULL,
  name_ar text NOT NULL,
  description_en text NOT NULL DEFAULT '',
  description_ar text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS categories_slug_idx ON categories (slug);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY,
  slug text NOT NULL,
  sku text NOT NULL DEFAULT '',
  name_en text NOT NULL,
  name_ar text NOT NULL,
  description_en text NOT NULL DEFAULT '',
  description_ar text NOT NULL DEFAULT '',
  price numeric(12,2) NOT NULL,
  previous_price numeric(12,2),
  currency text NOT NULL DEFAULT 'SYP',
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  sizes jsonb NOT NULL DEFAULT '[]',
  colors jsonb NOT NULL DEFAULT '[]',
  stock integer NOT NULL DEFAULT 0,
  is_featured boolean NOT NULL DEFAULT false,
  is_new_arrival boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS products_slug_idx ON products (slug);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS products_category_idx ON products (category_id);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS products_active_idx ON products (is_active);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS products_created_idx ON products (created_at);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS product_images (
  id uuid PRIMARY KEY,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  url text NOT NULL,
  alt_en text NOT NULL DEFAULT '',
  alt_ar text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  is_main boolean NOT NULL DEFAULT false
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS product_images_product_idx ON product_images (product_id);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS branches (
  id uuid PRIMARY KEY,
  slug text NOT NULL,
  name_en text NOT NULL,
  name_ar text NOT NULL,
  address_en text NOT NULL DEFAULT '',
  address_ar text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  maps_url text NOT NULL DEFAULT '',
  hours_en text NOT NULL DEFAULT '',
  hours_ar text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS branches_slug_idx ON branches (slug);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS settings (
  key text PRIMARY KEY,
  value_en text NOT NULL DEFAULT '',
  value_ar text NOT NULL DEFAULT ''
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS banners (
  id uuid PRIMARY KEY,
  title_en text NOT NULL DEFAULT '',
  title_ar text NOT NULL DEFAULT '',
  subtitle_en text NOT NULL DEFAULT '',
  subtitle_ar text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  link_url text NOT NULL DEFAULT '',
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS order_requests (
  id uuid PRIMARY KEY,
  customer_name text NOT NULL,
  phone text NOT NULL,
  branch_id uuid REFERENCES branches(id) ON DELETE SET NULL,
  branch_name text NOT NULL DEFAULT '',
  items jsonb NOT NULL DEFAULT '[]',
  subtotal numeric(14,2) NOT NULL DEFAULT '0',
  currency text NOT NULL DEFAULT 'SYP',
  notes text NOT NULL DEFAULT '',
  language text NOT NULL DEFAULT 'en',
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS order_requests_created_idx ON order_requests (created_at);
