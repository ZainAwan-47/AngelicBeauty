alter table public.products
  add column if not exists stock_indicator_enabled boolean not null default false,
  add column if not exists stock_quantity integer,
  add column if not exists stock_color text;

alter table public.products
  drop constraint if exists products_stock_quantity_check,
  add constraint products_stock_quantity_check
    check (stock_quantity is null or stock_quantity >= 0);
