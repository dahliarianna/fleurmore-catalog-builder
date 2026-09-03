alter table public.orders add column if not exists meta_event_id text;
create index if not exists orders_meta_event_id_idx on public.orders (meta_event_id);