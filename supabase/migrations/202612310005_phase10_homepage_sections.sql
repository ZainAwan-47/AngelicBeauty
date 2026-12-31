create table if not exists public.homepage_sections (
  id uuid primary key default gen_random_uuid(),
  heading text not null,
  icon text not null default 'none'
    check (icon in ('none', 'flame', 'trending', 'star', 'sparkles', 'tag')),
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.homepage_section_products (
  section_id uuid not null
    references public.homepage_sections(id) on delete cascade,
  product_id text not null
    references public.products(id) on update cascade on delete cascade,
  display_order integer not null default 0,
  primary key (section_id, product_id)
);

create index if not exists homepage_sections_active_order_idx
  on public.homepage_sections(is_active, display_order);
create index if not exists homepage_section_products_section_order_idx
  on public.homepage_section_products(section_id, display_order);
create index if not exists homepage_section_products_product_idx
  on public.homepage_section_products(product_id);

alter table public.homepage_sections enable row level security;
alter table public.homepage_section_products enable row level security;

grant select on public.homepage_sections to anon, authenticated;
grant select on public.homepage_section_products to anon, authenticated;
grant insert, update, delete on public.homepage_sections to authenticated;
grant insert, update, delete on public.homepage_section_products to authenticated;

drop policy if exists "Public can read active homepage sections" on public.homepage_sections;
create policy "Public can read active homepage sections"
  on public.homepage_sections
  for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "Public can read eligible homepage memberships" on public.homepage_section_products;
create policy "Public can read eligible homepage memberships"
  on public.homepage_section_products
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.homepage_sections section
      where section.id = homepage_section_products.section_id
        and section.is_active = true
    )
    and exists (
      select 1
      from public.products product
      where product.id = homepage_section_products.product_id
        and product.is_visible = true
        and product.is_available = true
    )
  );

drop policy if exists "Admins can read homepage sections" on public.homepage_sections;
create policy "Admins can read homepage sections"
  on public.homepage_sections
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can insert homepage sections" on public.homepage_sections;
create policy "Admins can insert homepage sections"
  on public.homepage_sections
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update homepage sections" on public.homepage_sections;
create policy "Admins can update homepage sections"
  on public.homepage_sections
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete homepage sections" on public.homepage_sections;
create policy "Admins can delete homepage sections"
  on public.homepage_sections
  for delete
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can read homepage memberships" on public.homepage_section_products;
create policy "Admins can read homepage memberships"
  on public.homepage_section_products
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can insert homepage memberships" on public.homepage_section_products;
create policy "Admins can insert homepage memberships"
  on public.homepage_section_products
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update homepage memberships" on public.homepage_section_products;
create policy "Admins can update homepage memberships"
  on public.homepage_section_products
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete homepage memberships" on public.homepage_section_products;
create policy "Admins can delete homepage memberships"
  on public.homepage_section_products
  for delete
  to authenticated
  using (public.is_admin());
