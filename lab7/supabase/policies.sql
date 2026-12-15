alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;

grant usage on schema public to authenticated;
grant select, update on public.profiles to authenticated;
grant select on public.products to authenticated;
grant select, insert on public.orders to authenticated;
grant usage, select on sequence public.orders_id_seq to authenticated;

create policy "Users can view their own profile"
on public.profiles for select to authenticated
using ( (select auth.uid()) = id );

create policy "Users can update their own profile"
on public.profiles for update to authenticated
using ( (select auth.uid()) = id )
with check ( (select auth.uid()) = id );

create policy "Products are visible to signed-in users"
on public.products for select to authenticated
using ( true );

create policy "Users can view their own orders"
on public.orders for select to authenticated
using ( (select auth.uid()) = user_id );

create policy "Users can create their own orders"
on public.orders for insert to authenticated
with check ( (select auth.uid()) = user_id );