create table if not exists public.categories (
  id text primary key,
  name text not null,
  slug text not null unique,
  image_url text,
  image_alt text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.products (
  id text primary key,
  name text not null,
  slug text not null unique,
  description text not null default '',
  price integer not null check (price >= 0),
  original_price integer check (original_price is null or original_price >= price),
  category_id text not null references public.categories(id) on update cascade on delete restrict,
  main_image_url text,
  image_urls text[] not null default '{}',
  is_available boolean not null default true,
  is_visible boolean not null default true,
  is_featured boolean not null default false,
  is_banner_eligible boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists products_category_id_idx
  on public.products(category_id);
create index if not exists products_visible_idx
  on public.products(is_visible);
create index if not exists products_available_idx
  on public.products(is_available);
create index if not exists products_featured_idx
  on public.products(is_featured);
create index if not exists products_display_order_idx
  on public.products(display_order);

alter table public.categories enable row level security;
alter table public.products enable row level security;

drop policy if exists "Public can read active categories" on public.categories;
create policy "Public can read active categories"
  on public.categories
  for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "Public can read visible products" on public.products;
create policy "Public can read visible products"
  on public.products
  for select
  to anon, authenticated
  using (is_visible = true);

revoke insert, update, delete on public.categories from anon, authenticated;
revoke insert, update, delete on public.products from anon, authenticated;
grant select on public.categories to anon, authenticated;
grant select on public.products to anon, authenticated;
