# Supabase catalog migration

Run the SQL files in the Supabase SQL Editor in filename order:

1. `202612310001_catalog_schema.sql`
2. `202612310002_seed_catalog.sql`
3. `202612310003_phase9_admin.sql`
4. `202612310004_phase9_admin_instructions.sql`
5. `202612310005_phase10_homepage_sections.sql`

The schema creates `categories` and `products`, enables RLS, and permits public
anonymous read access only to active categories and visible products. Anonymous
and authenticated browser clients are granted no insert, update, or delete
permissions.

## Phase 9 admin setup

Create an authorized admin account through Supabase Authentication, then add the
account UUID to `public.admin_users`:

```sql
insert into public.admin_users (user_id)
values ('YOUR_AUTH_USER_UUID')
on conflict (user_id) do nothing;
```

Do not add anonymous users or service-role keys to this table. The migration
creates the `angelicpicks-media` public-read Storage bucket with a 5 MB image
limit and admin-only upload/update/delete policies.
