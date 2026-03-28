-- Movimentações de Estoque
-- Execute no SQL Editor do Supabase

create table if not exists movimentacoes (
  id           uuid primary key default gen_random_uuid(),
  produto_id   uuid references produtos(id) on delete set null,
  produto_nome text not null,
  tipo         text not null check (tipo in ('criacao', 'edicao', 'exclusao', 'disponibilidade', 'quantidade')),
  descricao    text not null,
  criado_em    timestamptz not null default now()
);

alter table movimentacoes enable row level security;

-- Somente admins autenticados podem ler e escrever
create policy "Admin: acesso total a movimentações"
  on movimentacoes
  for all
  to authenticated
  using (true)
  with check (true);
