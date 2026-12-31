create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.admin_users enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

revoke all on public.admin_users from anon, authenticated;
grant select on public.admin_users to authenticated;
revoke execute on function public.is_admin() from anon, authenticated;
grant execute on function public.is_admin() to authenticated;

drop policy if exists "Admins can read admin users" on public.admin_users;
create policy "Admins can read admin users"
  on public.admin_users
  for select
  to authenticated
  using (user_id = auth.uid());

grant insert, update, delete on public.categories to authenticated;
grant insert, update, delete on public.products to authenticated;

drop policy if exists "Admins can read categories" on public.categories;
create policy "Admins can read categories"
  on public.categories
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can read products" on public.products;
create policy "Admins can read products"
  on public.products
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can insert categories" on public.categories;
create policy "Admins can insert categories"
  on public.categories
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update categories" on public.categories;
create policy "Admins can update categories"
  on public.categories
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete categories" on public.categories;
create policy "Admins can delete categories"
  on public.categories
  for delete
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can insert products" on public.products;
create policy "Admins can insert products"
  on public.products
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update products" on public.products;
create policy "Admins can update products"
  on public.products
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete products" on public.products;
create policy "Admins can delete products"
  on public.products
  for delete
  to authenticated
  using (public.is_admin());

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
) values (
  'angelicpicks-media',
  'angelicpicks-media',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can read catalog media" on storage.objects;
create policy "Public can read catalog media"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'angelicpicks-media');

drop policy if exists "Admins can upload catalog media" on storage.objects;
create policy "Admins can upload catalog media"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'angelicpicks-media'
    and public.is_admin()
  );

drop policy if exists "Admins can replace catalog media" on storage.objects;
create policy "Admins can replace catalog media"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'angelicpicks-media'
    and public.is_admin()
  )
  with check (
    bucket_id = 'angelicpicks-media'
    and public.is_admin()
  );

drop policy if exists "Admins can delete catalog media" on storage.objects;
create policy "Admins can delete catalog media"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'angelicpicks-media'
    and public.is_admin()
  );
