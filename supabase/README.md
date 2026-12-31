# Supabase catalog migration

Run the SQL files in the Supabase SQL Editor in filename order:

1. `202612310001_catalog_schema.sql`
2. `202612310002_seed_catalog.sql`

The schema creates `categories` and `products`, enables RLS, and permits public
anonymous read access only to active categories and visible products. Anonymous
and authenticated browser clients are granted no insert, update, or delete
permissions.
