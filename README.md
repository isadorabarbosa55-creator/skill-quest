# EduQuest — Plataforma de Atividades Extras

> 🤖 **É uma IA/agente? Leia primeiro [`AGENTS.md`](AGENTS.md).**
> 👤 **É uma pessoa?** Veja onde paramos em [`docs/STATUS.md`](docs/STATUS.md).

Plataforma gamificada onde o professor publica **atividades extras práticas** (tutorial passo a passo, vídeo do YouTube, arquivo de apoio) e o aluno **responde ou envia arquivos** para correção. Complementa o sistema onde as aulas teóricas acontecem.

- **Produção:** https://ead.huminn.com.br
- **Versão atual:** v1 (piloto) + notificação de entregas por e-mail (n8n + Gmail)

## Documentação

| Arquivo | Para quê |
|---|---|
| [`AGENTS.md`](AGENTS.md) | Instruções para qualquer agente de IA: regras do produto, como rodar, rotina de commit |
| [`docs/STATUS.md`](docs/STATUS.md) | **Memória viva** — onde paramos e próximos passos |
| [`docs/BRIEFING.md`](docs/BRIEFING.md) | Por que o projeto existe, decisões, arquitetura, fases v1 → v4 e roteiro de entrevista |
| [`docs/CHANGELOG.md`](docs/CHANGELOG.md) | Histórico do que mudou em cada commit |
| [`docs/ORIGINAL_SPEC.md`](docs/ORIGINAL_SPEC.md) | Pedido original usado para gerar o protótipo no Lovable |
| [`supabase/migrations/`](supabase/migrations) | SQL do banco (aplicar em ordem no Supabase) |
| [`supabase/functions/create-user/`](supabase/functions/create-user) | Função de criar conta / redefinir senha |

## Funcionalidades (v1)

**Professor:** cria contas de alunos (usuário + senha), redefine senhas, cria cursos → módulos → atividades com vídeo/PDF/passo a passo/tarefa, corrige entregas com nota e feedback, acompanha o progresso de cada aluno. Recebe e-mail a cada entrega.

**Aluno:** entra com usuário e senha, faz as atividades em ordem, responde em texto ou envia arquivo (PDF, Word, Excel, PowerPoint, TXT, PNG, JPG — até 10 MB), vê notas e feedbacks, ganha XP, sobe de nível e desbloqueia conquistas.

**Geral:** tema claro/escuro, interface em português.

## Rodar localmente

```bash
npm install
npm run dev      # http://localhost:8080
npm run build    # gera dist/ para a hospedagem
```

## Publicar

1. `npm run build`
2. Compacte o **conteúdo** de `dist/` (inclui o `.htaccess`, arquivo oculto).
3. Extraia na pasta do domínio `ead.huminn.com.br` (com SSL ativo).

## Stack

React · Vite · TypeScript · Tailwind · shadcn/ui · Supabase · n8n
