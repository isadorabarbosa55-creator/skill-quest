# EduQuest — Status / Checkpoint (memória viva)

> **Leia este arquivo primeiro ao começar uma nova sessão.** Depois leia [`BRIEFING.md`](BRIEFING.md) e [`CHANGELOG.md`](CHANGELOG.md).
> Regras para agentes: [`AGENTS.md`](../AGENTS.md). Atualize este arquivo **a cada commit**: o que foi feito, onde parou, o que fazer em seguida.

**Última atualização:** 28/11/2026 · **Versão:** v1 (piloto) + notificações (professor e aluno) + edição de alunos

---

## Onde paramos

1. ✅ **v1 pronta** para piloto (login por usuário, painel do professor, atividades, entregas, notas, gamificação, tema claro/escuro).
2. ✅ **`dist/` gerada** — compactar o **conteúdo** da pasta e subir em `ead.huminn.com.br` (não esquecer o `.htaccess`, arquivo oculto).
3. ✅ **Notificação de entrega funcionando (Supabase → n8n → Gmail)** — e-mail de teste entregue; falta confirmar com uma entrega real de aluno.
4. ✅ **GitHub em dia** — push feito com a conta dona (`isadorabarbosa55-creator`). O Lovable sincroniza pelo GitHub.
5. ✅ **Repositório organizado para qualquer agente**: `AGENTS.md` (leia primeiro), `README.md`, `docs/CHANGELOG.md` com todo o histórico.
6. ⏭️ **Próxima sessão começa com a entrevista de automação** (`BRIEFING.md`, seção 7).

---

## Automação de notificações — como está montado

```
Aluno envia atividade
  → Supabase grava em public.submissions
  → gatilho on_submission_created_notify (função notify_n8n_new_submission, via pg_net)
  → POST https://institutoanahickmann.app.n8n.cloud/webhook/eduquest-entrega
       cabeçalho x-eduquest-secret: <código secreto>
  → n8n workflow "EduQuest — Nova entrega (professor + confirmação ao aluno)"  (id UCydGA6AtQbuEYLV, ATIVO)
       Webhook → IF "Código secreto confere?" ─┬→ Gmail "E-mail ao professor"
                                               └→ IF "Aluno tem e-mail?" → OpenAI "ChatGPT — mensagem ao aluno" → Gmail "E-mail ao aluno"
```

- **Confirmação ao aluno:** só para quem tem e-mail de contato (`profiles.contact_email`, opcional, informado na criação da conta). O ChatGPT (`gpt-5-mini`, credencial do fluxo "Radar IA") escreve a mensagem.
- O professor cadastra ou altera o e-mail de contato em **Alunos → Editar**.

- **Configurações** ficam na tabela privada `public.app_settings` (sem acesso pelo app):
  `n8n_submission_webhook`, `n8n_secret`, `app_url` (= `https://ead.huminn.com.br`).
  O **código secreto não está no Git**: ele está em `app_settings.n8n_secret` e no nó IF do n8n (precisam ser iguais).
- **Gmail:** usa a credencial já existente no n8n "Gmail account".
- **Destinatário atual:** `isadorabarbosa55@gmail.com` (nó "E-mail ao professor") — **confirmar/trocar** com a equipe.
- Se o n8n estiver fora do ar, **a entrega do aluno não é bloqueada** (o gatilho só registra um aviso).
- SQL da instalação: [`supabase/migrations/20261128020000_n8n_submission_webhook.sql`](../supabase/migrations/20261128020000_n8n_submission_webhook.sql).

### Teste feito
- Envio de teste do Supabase com código **errado** → n8n recebeu (execução #20, sucesso) e **parou no IF**, sem enviar e-mail. ✅ Ligação Supabase ↔ n8n confirmada.
- Envio de teste com código **correto** (dados fictícios, sem criar entrega) → execução #21: Gmail **enviou** o e-mail para `isadorabarbosa55@gmail.com`. ✅ Fluxo completo funcionando.
- Confirmação ao aluno com ChatGPT → execução #23: texto gerado e os dois e-mails enviados (dados fictícios). ✅
- **Ainda não testado:** disparo a partir de uma entrega real de aluno (o gatilho do banco) e o caminho "aluno sem e-mail" (deve avisar só o professor).

---

## Próximos passos (em ordem)

1. **GitHub**: o Git deste PC agora entra como `isadorabarbosa55-creator` (dona). Se der 403 de novo, é porque voltou a usar a credencial da `movimenttech`: remover `git:https://github.com` no Gerenciador de Credenciais do Windows e logar como a dona.
2. **Confirmar com uma entrega real**: criar um aluno de teste, enviar uma atividade e conferir o e-mail em `isadorabarbosa55@gmail.com` (ou trocar o destinatário no nó "E-mail ao professor" do n8n).
3. **Publicar a `dist/`** em `ead.huminn.com.br` com SSL ativo.
4. **Supabase → Authentication → URL Configuration**: trocar **Site URL** para `https://ead.huminn.com.br`.
5. **Limpar dados de teste** (vídeo "Me at the zoo" na atividade "Interface e Navegação", entregas de teste da professora).
6. **Entrevista de automação** (BRIEFING §7) → planejar v2: feedback automático ao aluno, resumo diário, referências por atividade, pré-correção com IA.

---

## Referências rápidas

| Item | Valor |
|---|---|
| Repositório | `isadorabarbosa55-creator/skill-quest` (branch `main`) |
| Supabase | projeto `bfxlbxnfkyiixhtmwady` (plano gratuito) |
| Domínio | `ead.huminn.com.br` |
| n8n | `institutoanahickmann.app.n8n.cloud` · workflow `UCydGA6AtQbuEYLV` |
| Edge Function | `create-user` (criar conta / redefinir senha; só admins) |
| Login técnico dos alunos | `<usuario>@alunos.ead.huminn.com.br` (nunca recebe e-mail) |
| Rodar local | `npm install` → `npm run dev` (porta 8080/8081) |
| Gerar build | `npm run build` → pasta `dist/` |
