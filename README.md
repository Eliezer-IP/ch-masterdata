# CH Master Data · Assistente de Mapeamento

Assistente inteligente para mapeamento de fluxo de projetos de integração ERP.

## Stack
- **Frontend:** HTML + CSS + JavaScript puro
- **Auth + Banco:** Supabase
- **IA:** Google Gemini 2.0 Flash
- **Hospedagem:** Vercel

## Estrutura
```
ch-masterdata/
├── index.html        # Tela de login / cadastro
├── chat.html         # Tela do assistente
├── css/
│   └── style.css     # Estilos completos
└── js/
    ├── config.js     # Chaves de API e system prompt
    ├── auth.js       # Login, registro, logout
    └── chat.js       # Lógica do chat com Gemini
```

## Deploy no Vercel

1. Suba este projeto para um repositório GitHub
2. Acesse vercel.com e clique em "Add New Project"
3. Importe o repositório do GitHub
4. Clique em "Deploy" — sem configurações extras
5. Acesse a URL gerada (ex: ch-masterdata.vercel.app)

## Supabase — SQL necessário

Execute no SQL Editor do Supabase:

```sql
create table usuarios (
  id uuid references auth.users primary key,
  email text unique not null,
  nome text,
  empresa text,
  perfil text check (perfil in ('cliente', 'consultor')) default 'cliente',
  ativo boolean default true,
  criado_em timestamp default now()
);

-- Permitir que usuários leiam/atualizem seus próprios dados
alter table usuarios enable row level security;

create policy "Usuário vê seus próprios dados"
  on usuarios for select using (auth.uid() = id);

create policy "Usuário atualiza seus próprios dados"
  on usuarios for update using (auth.uid() = id);

create policy "Inserir na criação de conta"
  on usuarios for insert with check (auth.uid() = id);
```

## Adicionar consultor (admin)

Para promover um usuário a consultor, execute no SQL Editor:

```sql
update usuarios set perfil = 'consultor' where email = 'consultor@chmasterdata.com';
```
