-- Neon (Postgres) schema: OTP login, user details, wallet ledger, saved recharges.
-- The API creates all of this automatically on first use; run it by hand only if
-- you want the tables before the first request.

create table if not exists users (
  id            uuid primary key default gen_random_uuid(),
  phone         text unique not null,
  name          text not null default '',
  email         text not null default '',
  created_at    timestamptz not null default now(),
  last_login_at timestamptz
);

create table if not exists otp_codes (
  id          uuid primary key default gen_random_uuid(),
  phone       text not null,
  code_hash   text not null,
  attempts    integer not null default 0,
  expires_at  timestamptz not null,
  consumed_at timestamptz,
  created_at  timestamptz not null default now()
);
create index if not exists otp_codes_phone_idx on otp_codes (phone, created_at desc);

create table if not exists sessions (
  token_hash text primary key,
  user_id    uuid not null references users(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create table if not exists wallets (
  user_id       uuid primary key references users(id) on delete cascade,
  balance_paise bigint not null default 0,
  updated_at    timestamptz not null default now()
);

create table if not exists wallet_txns (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references users(id) on delete cascade,
  kind                text not null check (kind in ('topup', 'debit', 'refund')),
  amount_paise        bigint not null,
  balance_after_paise bigint not null,
  note                text not null default '',
  ref_id              text,
  created_at          timestamptz not null default now()
);
create index if not exists wallet_txns_user_idx on wallet_txns (user_id, created_at desc);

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
create index if not exists saved_recharges_phone_idx on saved_recharges (phone, created_at desc);
