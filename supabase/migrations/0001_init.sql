-- PayMeBack initial schema

create extension if not exists pgcrypto;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  created_by uuid null,
  created_at timestamp with time zone not null default now()
);

create table if not exists public.participants (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  name text not null,
  amount numeric not null,
  paid boolean not null default false,
  paid_at timestamp with time zone null
);


