# AGENTS.md — Leia primeiro (qualquer IA ou agente)

Este arquivo é a porta de entrada para **qualquer agente de IA** (Claude, ChatGPT/Codex, Copilot, Cursor, Gemini, Lovable…) que for trabalhar neste repositório, em qualquer computador.

## 1. Antes de fazer qualquer coisa, leia nesta ordem

1. **[`docs/STATUS.md`](docs/STATUS.md)** — onde o trabalho parou e quais são os próximos passos. *É a memória viva do projeto.*
2. **[`docs/BRIEFING.md`](docs/BRIEFING.md)** — por que o projeto existe, decisões tomadas, arquitetura e fases (v1 → v4).
3. **[`docs/CHANGELOG.md`](docs/CHANGELOG.md)** — histórico do que foi alterado em cada commit.
4. Depois, o código.

Se `STATUS.md` disser que há uma tarefa combinada para "a próxima sessão" (ex.: entrevista de automação), **comece por ela**.

## 2. O projeto em 30 segundos

**EduQuest** é uma plataforma de **atividades extras práticas** do Instituto (as aulas teóricas ficam em outro sistema). O professor publica atividades com tutorial, vídeo e arquivo de apoio; o aluno responde ou envia arquivo; o professor corrige com nota e feedback. Tudo é gamificado (XP, níveis, sequência, conquistas). Objetivo de longo prazo: automação total com **n8n** e IA.

| Item | Onde |
|---|---|
| Front-end | React + Vite + TypeScript + Tailwind + shadcn/ui (`src/`) |
| Back-end | Supabase (Postgres + RLS, Auth, Storage, Edge Functions) — projeto `bfxlbxnfkyiixhtmwady` |
| Migrações SQL | `supabase/migrations/` (aplicadas manualmente no SQL Editor do Supabase, em ordem) |
| Edge Function | `supabase/functions/create-user/` (criar conta / redefinir senha — só admins) |
| Automação | n8n `institutoanahickmann.app.n8n.cloud` (workflow "EduQuest — Nova entrega") |
| Produção | `https://ead.huminn.com.br` (sobe-se o conteúdo de `dist/`) |
| Lovable | sincroniza por este repositório (branch `main`) |

## 3. Regras do produto (não mude sem a equipe pedir)

- **Só professores criam contas** (Alunos → Nova conta). Não existe cadastro público.
- **Aluno entra com usuário + senha**; e-mail é opcional. E-mail técnico: `<usuario>@alunos.ead.huminn.com.br` (nunca recebe mensagens).
- **Não existe "Esqueci a senha"** — só o professor redefine, pelo painel.
- **Sem SMTP no domínio.** Notificações saem pelo **Gmail via n8n**.
- **Arquivos aceitos nas entregas:** PDF, Word, Excel, PowerPoint, TXT, PNG, JPG — até 10 MB. Não adicionar MP4/MP3/ZIP/código (plano gratuito).
- Nos textos da interface usa-se **"atividade"**, nunca "aula". (No código/banco as tabelas ainda se chamam `lessons`.)
- XP e progresso são calculados **no servidor** (`complete_lesson`). Nunca dar XP pelo navegador.

## 4. Como rodar

```bash
npm install
npm run dev        # http://localhost:8080 (ou 8081)
npm run build      # gera dist/ para a hospedagem
npx tsc -p tsconfig.app.json --noEmit   # checagem de tipos
npx vitest run     # testes
```

A URL e a chave **publishable** do Supabase já têm padrão em `src/lib/supabase.ts` (são públicas). Para outro projeto, use `.env.local` (modelo em `.env.example`). **Nunca** coloque a chave secreta/service role no front-end nem no Git.

## 5. Rotina obrigatória a cada commit ✅

Todo agente, **sempre que fizer um commit**, deve no mesmo commit:

1. **`docs/CHANGELOG.md`** — adicionar uma entrada no topo da seção "Histórico":
   ```
   ### AAAA-MM-DD — título curto
   - O que mudou (em linguagem simples)
   - Arquivos/áreas principais
   - Algo que precisa ser feito fora do código (SQL a rodar, deploy da função, configuração no n8n/Supabase)
   ```
2. **`docs/STATUS.md`** — atualizar "Onde paramos" e "Próximos passos" e a data de "Última atualização".
3. Se uma decisão de produto mudou, atualizar **`docs/BRIEFING.md`** e a seção 3 deste arquivo.
4. Se criou SQL, salvar em `supabase/migrations/AAAAMMDDHHMMSS_descricao.sql` e anotar no CHANGELOG se **já foi aplicado** no Supabase ou não.
5. Mensagem de commit em português, explicando **o porquê**.

> Objetivo: qualquer pessoa ou IA que abrir o GitHub amanhã deve entender, só lendo `docs/`, o que existe, o que mudou e o que fazer a seguir.

## 6. Cuidados

- **Segredos fora do Git**: código secreto do n8n, chaves de serviço, senhas. Eles vivem no Supabase (`public.app_settings`, secrets das Edge Functions) e no n8n.
- Mudanças no banco: **sempre** com RLS. Cada aluno só pode ver os próprios dados.
- Ao mudar a Edge Function, é preciso **reimplantá-la** no painel do Supabase (Edge Functions → create-user → Código → Implantar).
- `dist/`, `node_modules/`, `.env.local` e `*.zip` não vão para o Git.
