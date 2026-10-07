-- 1. Per-piece options shown on the product page. An empty list hides that
--    choice. Existing pieces start with the lists the site used until now.

alter table public.products
  add column fabrics text[] not null
    default array['Premium Cotton', 'Italian Wool', 'Silk Blend', 'Help me choose'],
  add column colours text[] not null
    default array['Black', 'Ivory', 'Brown', 'Navy', 'Something else'],
  add column sizes text[] not null
    default array['Made to measure', 'S', 'M', 'L', 'XL', 'XXL'];

alter table public.products
  add constraint products_options_size check (
    cardinality(fabrics) <= 20 and cardinality(colours) <= 20 and cardinality(sizes) <= 20
  );

-- 2. Site settings — contact details and the WhatsApp number every button
--    uses. Exactly one row (id = 1), edited in /admin/settings.

create table public.site_settings (
  id smallint primary key default 1 check (id = 1),
  -- International format, digits only, e.g. 2348031234567.
  whatsapp_number text not null check (whatsapp_number ~ '^[1-9][0-9]{7,14}$'),
  email text check (char_length(email) <= 120),
  phone text check (char_length(phone) <= 40),
  instagram text check (char_length(instagram) <= 60),
  tiktok text check (char_length(tiktok) <= 60),
  studio_address text check (char_length(studio_address) <= 200),
  location_line text check (char_length(location_line) <= 60),
  updated_at timestamptz not null default now()
);

create trigger site_settings_touch before update on public.site_settings
  for each row execute function public.touch_updated_at();

insert into public.site_settings
  (whatsapp_number, email, instagram, studio_address, location_line)
values
  ('2348052463881', 'hello@kedejfits.com', 'kedejfits', 'Lagos, Nigeria — by appointment', 'Lagos, Nigeria')
on conflict (id) do nothing;

revoke all on public.site_settings from anon;
grant select, insert, update on public.site_settings to service_role;
grant select, update on public.site_settings to authenticated;

alter table public.site_settings enable row level security;

create policy "Admins manage site settings" on public.site_settings
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
