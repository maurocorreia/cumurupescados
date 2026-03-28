-- ============================================================
-- Fish Store — Supabase Schema + RLS Policies
-- Run this in the Supabase SQL Editor
-- ============================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- Products table
create table if not exists produtos (
  id          uuid primary key default gen_random_uuid(),
  nome        text not null,
  descricao   text,
  preco       numeric(10,2) not null check (preco >= 0),
  categoria   text check (categoria in ('Peixes', 'Camarão', 'Frutos do Mar', 'Mariscos', 'Congelados')),
  imagem_url  text,
  disponivel  boolean not null default true,
  quantidade  integer not null default 0 check (quantidade >= 0),
  criado_em   timestamptz not null default now()
);

-- ============================================================
-- Row Level Security
-- ============================================================

alter table produtos enable row level security;

-- Public: can only read available products
create policy "Leitura pública de produtos disponíveis"
  on produtos
  for select
  to anon
  using (disponivel = true);

-- Authenticated (admin): full access
create policy "Admin: acesso total"
  on produtos
  for all
  to authenticated
  using (true)
  with check (true);

-- ============================================================
-- Storage bucket for product images
-- ============================================================

insert into storage.buckets (id, name, public)
values ('produtos', 'produtos', true)
on conflict (id) do nothing;

-- Public read on images
create policy "Leitura pública de imagens"
  on storage.objects
  for select
  to anon
  using (bucket_id = 'produtos');

-- Admin upload/delete
create policy "Admin: upload de imagens"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'produtos');

create policy "Admin: exclusão de imagens"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'produtos');
