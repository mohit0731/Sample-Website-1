-- XYZ Menswear — Supabase / PostgreSQL Production Schema
-- Mirrors SQLite migrations 1-3 with strict Row Level Security (RLS).

create extension if not exists "pgcrypto";

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text default '',
  image_url text default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  subtitle text default '',
  description text not null,
  fabric_info text default '',
  fit_info text default '',
  care_info text default '',
  price integer not null check (price >= 1),
  compare_at_price integer check (compare_at_price is null or compare_at_price >= price),
  category_slug text not null references public.categories(slug) on update cascade,
  collection_tags jsonb not null default '[]'::jsonb,
  images jsonb not null default '[]'::jsonb,
  colors jsonb not null default '[]'::jsonb,
  sizes jsonb not null default '["XS","S","M","L","XL","XXL"]'::jsonb,
  stock_by_variant jsonb not null default '{}'::jsonb,
  total_stock integer not null default 0 check (total_stock >= 0),
  featured boolean not null default false,
  trending boolean not null default false,
  is_active boolean not null default true,
  popularity_score integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_active_cat on public.products(is_active, category_slug);
create index if not exists idx_products_price on public.products(price);
create index if not exists idx_products_popularity on public.products(popularity_score desc);

create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_type text not null check (discount_type in ('percentage', 'fixed')),
  discount_value integer not null check (discount_value > 0),
  min_order_amount integer not null default 0,
  max_uses integer,
  max_discount_amount integer,
  used_count integer not null default 0,
  is_active boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  phone text default '',
  password_hash text not null,
  password_algo text not null default 'argon2id',
  email_verified boolean not null default false,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_id uuid references public.customers(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  shipping_address text not null,
  city text not null,
  state text not null,
  pin_code text not null,
  payment_method text not null check (payment_method in ('razorpay', 'upi', 'card', 'cod')),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  currency text not null default 'INR',
  razorpay_order_id text,
  razorpay_payment_id text unique,
  razorpay_signature text,
  paid_at timestamptz,
  access_token_hash text,
  order_status text not null default 'pending' check (order_status in ('pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled', 'expired')),
  subtotal integer not null,
  discount_amount integer not null default 0,
  shipping_amount integer not null default 0,
  total_amount integer not null,
  coupon_code text,
  items jsonb not null default '[]'::jsonb,
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_email on public.orders(customer_email);
create index if not exists idx_orders_rzp_order on public.orders(razorpay_order_id);

create table if not exists public.sessions (
  id uuid primary key,
  user_id uuid not null references public.customers(id) on delete cascade,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  ip_address text default '',
  user_agent text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.password_reset_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.customers(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.email_verification_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.customers(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.inventory_reservations (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  variant_key text not null,
  quantity integer not null check (quantity > 0),
  status text not null default 'active' check (status in ('active', 'committed', 'released', 'expired')),
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.webhook_events (
  id text primary key,
  provider text not null,
  event_type text not null,
  payload_hash text not null,
  processed_at timestamptz not null default now()
);

create table if not exists public.coupon_redemptions (
  id uuid primary key default gen_random_uuid(),
  coupon_id uuid not null references public.coupons(id) on delete cascade,
  order_id uuid not null unique references public.orders(id) on delete cascade,
  customer_email text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  order_ref text default '',
  message text not null,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

-- Strict Row Level Security on every table
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.coupons enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.sessions enable row level security;
alter table public.password_reset_tokens enable row level security;
alter table public.email_verification_tokens enable row level security;
alter table public.inventory_reservations enable row level security;
alter table public.webhook_events enable row level security;
alter table public.coupon_redemptions enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.contact_messages enable row level security;

create policy "Public read active categories" on public.categories
  for select using (true);

create policy "Public read active products" on public.products
  for select using (is_active = true);

create policy "Customers read own profile" on public.customers
  for select using (auth.uid() = id);

create policy "Customers read own orders" on public.orders
  for select using (auth.uid() = customer_id);

create table if not exists public.rate_limits (
  key text primary key,
  count integer not null,
  reset_at bigint not null
);

create table if not exists public.email_outbox (
  id uuid primary key default gen_random_uuid(),
  recipient text not null,
  subject text not null,
  purpose text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.media_assets (
  filename text primary key,
  content_type text not null,
  data_base64 text not null,
  created_at timestamptz not null default now()
);

alter table public.rate_limits enable row level security;
alter table public.email_outbox enable row level security;
alter table public.media_assets enable row level security;
