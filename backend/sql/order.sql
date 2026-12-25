create or replace function public.get_my_orders()
returns jsonb language sql security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'reservation_id', r.id, 'food_name', f.food_name,
    'quantity', r.quantity, 'total_price', r.total_price,
    'status', r.status, 'pickup_time', r.pickup_time,
    'pickup_address', f.pickup_address, 'pickup_otp', r.pickup_otp
  ) order by r.pickup_time desc nulls last), '[]'::jsonb)
  from public.reservations r
  join public.food_listings f on f.id = r.food_listing_id
  where r.user_id = auth.uid();
$$;
revoke execute on function public.get_my_orders() from public, anon;
grant execute on function public.get_my_orders() to authenticated;