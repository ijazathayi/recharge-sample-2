-- Neon (Postgres) schema for saved recharge attempts.
-- The API creates this automatically on first use, so running it by hand is only
-- needed if you want the table before the first request.

create table if not exists saved_recharges (
  id          text primary key,
  phone       text not null,
  name        text not null default 'Guest',
  number      text not null,
  operator    text not null,
  plan        text not null default '',
  amount      integer not null default 0,
  status      text not null default 'SUCCESS',
  at_label    text not null default '',
  created_at  timestamptz not null default now()
);

create index if not exists saved_recharges_phone_idx
  on saved_recharges (phone, created_at desc);
