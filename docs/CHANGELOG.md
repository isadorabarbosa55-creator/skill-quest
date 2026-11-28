# Changelog — EduQuest

Histórico do que mudou, do mais recente para o mais antigo.
**Regra:** todo commit adiciona uma entrada aqui (veja [`AGENTS.md`](../AGENTS.md) §5).

Formato de cada entrada:

```
### AAAA-MM-DD — título curto
- O que mudou (linguagem simples)
- Arquivos/áreas principais
- Ação fora do código (SQL aplicado? função reimplantada? configuração no n8n/Supabase?)
```

---

## Histórico

### 2026-11-28 — Professor edita nome e e-mail de contato do aluno
- Na tela **Alunos**, novo botão **Editar** em cada linha: altera o nome e o e-mail de contato (opcional) de uma conta já criada. O usuário de login não muda.
- A lista mostra o e-mail de cada aluno (ou "sem e-mail — não recebe confirmação") e a busca também procura por e-mail.
- Arquivos: `src/components/admin/EditStudentDialog.tsx`, `src/pages/admin/AdminStudentsPage.tsx`, `useUpdateStudent` em `src/lib/api.ts`.
- Ação fora do código: nenhuma (o banco já permitia ao professor editar perfis). `dist/` gerada de novo.
- Teste: e-mail de contato da conta da professora salvo pelo painel e exibido na lista.

### 2026-11-28 — Confirmação ao aluno escrita pelo ChatGPT
- Quando o aluno envia uma tarefa, além do aviso ao professor, o n8n agora manda ao **aluno** um e-mail confirmando o envio. O texto é escrito pelo ChatGPT (`gpt-5-mini`, mesma credencial do fluxo "Radar IA"), em tom acolhedor, chamando o aluno pelo primeiro nome.
- Só recebe quem tem **e-mail de contato** cadastrado (campo opcional na criação da conta). Sem e-mail, o fluxo só avisa o professor.
- O aviso do Supabase passou a incluir `email_aluno` e `link_aluno` (`/history`).
- Workflow n8n renomeado para "EduQuest — Nova entrega (professor + confirmação ao aluno)": Webhook → IF código secreto → [E-mail ao professor] + [Aluno tem e-mail? → ChatGPT — mensagem ao aluno → E-mail ao aluno].
- Arquivo: `supabase/migrations/20261128030000_notify_student_email.sql`.
- Ação fora do código: SQL **aplicado**; workflow **publicado** no n8n. Teste (execução #23, dados fictícios) enviou os dois e-mails para `isadorabarbosa55@gmail.com`.

### 2026-11-28 — Organização do repositório para qualquer agente
- Criado `AGENTS.md` (porta de entrada para qualquer IA), `CLAUDE.md` e `.github/copilot-instructions.md` apontando para ele.
- README reescrito com guia "leia primeiro"; o pedido original do Lovable foi preservado em `docs/ORIGINAL_SPEC.md`.
- Criado este CHANGELOG com todo o histórico desde o início.
- `.gitignore`: ignora `*.zip` (pacotes da hospedagem) e `.env`.
- Nova regra: todo commit atualiza `docs/CHANGELOG.md` e `docs/STATUS.md`.
- Ação fora do código: nenhuma.

### 2026-11-28 — Checkpoint: GitHub sincronizado (`a0da404`)
- `docs/STATUS.md` atualizado: push passou a ser feito pela conta dona `isadorabarbosa55-creator`.

### 2026-11-28 — Teste do e-mail de notificação (`0632b4d`)
- Envio de teste (dados fictícios) pelo fluxo Supabase → n8n → Gmail entregue em `isadorabarbosa55@gmail.com` (execução n8n #21).

### 2026-11-28 — Notificação de entregas via n8n + Gmail (`ea5eb7e`)
- Gatilho `on_submission_created_notify` (função `notify_n8n_new_submission`, extensão `pg_net`) envia cada nova entrega ao webhook do n8n com código secreto no cabeçalho `x-eduquest-secret`. Falha no aviso nunca bloqueia a entrega.
- Tabela privada `public.app_settings` (`n8n_submission_webhook`, `n8n_secret`, `app_url`) — valores **não** estão no Git.
- Workflow n8n "EduQuest — Nova entrega (aviso ao professor)" (id `UCydGA6AtQbuEYLV`): Webhook → IF código secreto → Gmail.
- Criado `docs/STATUS.md` (memória viva).
- Arquivo: `supabase/migrations/20261128020000_n8n_submission_webhook.sql`.
- Ação fora do código: SQL **aplicado** no Supabase; workflow **ativo** no n8n.

### 2026-11-28 — Briefing do projeto (`6e7cf60`)
- `docs/BRIEFING.md`: motivo do projeto, regras, arquitetura, o que foi feito, fases v2–v4, riscos e roteiro de 15 perguntas para a entrevista de automação.

### 2026-11-28 — "Aula" → "Atividade" (`0394662`)
- Todos os textos da interface passaram a usar "atividade". Mensagens de erro do banco são traduzidas no front (`LessonPage`).
- Tabelas e código continuam com o nome `lessons`.

### 2026-11-28 — v1: plataforma conectada ao Supabase (`deb90df`)
- **Acesso:** login por usuário e senha (`toLoginEmail` em `src/lib/auth.tsx`); só professores criam contas e redefinem senhas pela Edge Function `create-user`; cadastro público e "Esqueci a senha" removidos; botão mostrar senha.
- **Conteúdo:** CRUD de cursos, módulos e atividades (`src/pages/admin/`), com vídeo (YouTube/Vimeo ou upload), PDF, passo a passo, tarefa e "exigir entrega".
- **Aluno:** atividades com bloqueio de ordem no servidor, entregas com arquivo, histórico de notas (`HistoryPage`).
- **Gamificação:** XP, níveis, sequência e conquistas calculados no banco (`complete_lesson`).
- **Correção:** nota e feedback; conquista "Nota Perfeita" automática.
- **Interface:** tema claro/escuro, página em pt-BR com tradução automática bloqueada (evitava travamentos do React).
- **Hospedagem:** `public/.htaccess` (rotas SPA, HTTPS, cabeçalhos) e `public/_redirects`.
- **Segurança:** `npm audit fix`, Vitest 4, remoção do `zod` não usado (26 → 15 vulnerabilidades, nenhuma crítica).
- Dados fictícios (`src/data/mockData.ts`) removidos.
- Migrações: `20261127000000_initial_schema.sql`, `20261128000000_lms_core.sql`, `20261128010000_usernames.sql`.
- Ação fora do código: todas as migrações **aplicadas**; Edge Function `create-user` **implantada** (Verify JWT desligado; a função valida o admin no código); cadastro público **desligado**; URLs de redirecionamento configuradas (`localhost:8081`, `ead.huminn.com.br`).

### Antes de 2026-11-27 — Protótipo do Lovable (`45704d9` … `a15054d`)
- Front-end gamificado gerado no Lovable, com dados fictícios e sem back-end.
