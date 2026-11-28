# EduQuest — Briefing do Projeto

> Plataforma de **atividades extras** do Instituto, integrada ao sistema onde as aulas já acontecem.
> Documento vivo: atualize a cada versão. **Estado atual e próximos passos: [`STATUS.md`](STATUS.md)** · Histórico: [`CHANGELOG.md`](CHANGELOG.md) · Regras para agentes: [`AGENTS.md`](../AGENTS.md).
> Última atualização: 28/11/2026 · Versão atual: **v1 (protótipo piloto)**

---

## 1. Por que este EAD existe

As aulas teóricas já estão hospedadas em outro sistema. O que faltava era um lugar para a **prática acompanhada**:

- o professor **envia atividades extras** (tutorial passo a passo, vídeo do YouTube mostrando como fazer, arquivo de apoio para baixar);
- o aluno **faz a atividade e devolve** (resposta escrita na própria plataforma e/ou arquivo);
- o professor **recebe, corrige e dá feedback**;
- tudo isso de forma **gamificada** (XP, níveis, sequência de dias, conquistas) para manter o aluno engajado.

**O EduQuest não substitui o sistema de aulas.** Ele é o complemento prático: atividades, entregas e feedback.

### Visão de longo prazo

Chegar a um sistema **100% automático** e, quando fizer sentido, **auto-retroalimentado**:

1. o aluno entrega → o professor é avisado automaticamente;
2. o **n8n** faz uma **primeira conferência** da entrega (com IA) e sugere nota/feedback;
3. com base no desempenho, o sistema **cria novas atividades personalizadas** para cada aluno (reforço onde ele errou, desafio onde foi bem);
4. o ciclo se repete sozinho, com o professor atuando como **supervisor**, não como operador.

---

## 2. Quem usa

| Perfil | O que faz |
|---|---|
| **Professor / Admin** | Cria contas dos alunos, publica cursos e atividades, corrige entregas, redefine senhas |
| **Aluno** | Entra com **usuário e senha** (sem e-mail obrigatório), faz as atividades, envia arquivos, acompanha notas, XP e conquistas |

Regras definidas:
- **Só o professor cria contas** — não existe cadastro público.
- **Só o professor redefine senhas** — não existe "Esqueci a senha" (não há e-mail configurado no domínio).
- Aluno **não precisa de e-mail**; o login é por nome de usuário.

---

## 3. Arquitetura atual

| Camada | Tecnologia |
|---|---|
| Front-end | React + Vite + TypeScript + Tailwind + shadcn/ui (originado no Lovable) |
| Banco, login e arquivos | **Supabase** (Postgres com RLS, Auth, Storage, Edge Functions) |
| Hospedagem | Arquivos estáticos (`dist/`) em `ead.huminn.com.br` |
| Código | GitHub `isadorabarbosa55-creator/skill-quest` (sincronizado com o Lovable) |
| Automação (próxima fase) | **n8n** + **Gmail** |

Pontos importantes:
- **Segurança no banco (RLS)**: cada aluno só vê os próprios dados; só admin cria/edita conteúdo e corrige.
- **XP e progresso são calculados no servidor** (`complete_lesson`) — o aluno não consegue "dar XP para si mesmo".
- **Ordem das atividades é garantida no servidor**: não dá para pular atividade.
- **Contas** são criadas pela Edge Function `create-user` (só aceita admins; contas já nascem confirmadas).
- Login por usuário: o Supabase exige e-mail, então cada aluno tem um e-mail técnico invisível `usuario@alunos.ead.huminn.com.br` que **nunca recebe mensagens**.

Migrações SQL: [`supabase/migrations/`](../supabase/migrations) · Função de contas: [`supabase/functions/create-user/`](../supabase/functions/create-user)

---

## 4. O que já foi feito — v1 (protótipo piloto) ✅

### Acesso
- [x] Login por **usuário e senha** (professor também entra com e-mail)
- [x] Botão de mostrar/ocultar senha
- [x] Professor cria contas (Aluno ou Professor) com senha provisória gerada e botão "Copiar acesso"
- [x] Professor **redefine senha** de qualquer aluno pelo painel
- [x] Cadastro público desligado no Supabase

### Conteúdo (painel do professor)
- [x] Cursos → Módulos → **Atividades** (criar, editar, reordenar, publicar/rascunho, excluir)
- [x] Cada atividade: vídeo (**link do YouTube/Vimeo** ou upload até 50 MB), passo a passo, PDF de apoio, enunciado da tarefa, "exigir entrega", XP
- [x] Tipos: Atividade (10 XP), Quiz (25 XP), Prova (100 XP) — valores editáveis

### Entregas e feedback
- [x] Aluno responde em texto e/ou anexa arquivo: **PDF, Word, Excel, PowerPoint, TXT, PNG, JPG — até 10 MB**
- [x] Professor vê pendentes, abre o arquivo, dá **nota (0–100) e feedback**
- [x] Aluno vê histórico de entregas, notas e feedbacks ("Notas e Tarefas")

### Gamificação
- [x] XP, níveis (100 XP por nível), sequência de dias, 8 conquistas automáticas
- [x] Progresso por curso e por área de habilidade

### Experiência
- [x] Tema claro/escuro
- [x] Linguagem "atividade" (não "aula") — as aulas ficam no outro sistema
- [x] Página bloqueada para tradução automática do navegador (evita travamentos)

### Publicação
- [x] Build de produção (`dist/`) com `.htaccess` (rotas, HTTPS, cabeçalhos de segurança)

---

## 5. Próximas fases

### v2 — Automação com n8n (próxima)
- [x] **Notificação ao professor** a cada entrega: gatilho no Supabase (`pg_net`) → Webhook n8n (com código secreto) → **Gmail** — ligado; falta teste real do e-mail (ver [`STATUS.md`](STATUS.md))
- [x] **Confirmação automática ao aluno** assim que ele envia (e-mail escrito pelo ChatGPT; só para quem tem e-mail de contato)
- [x] Tela para o professor editar nome e e-mail de contato do aluno (Alunos → Editar)
- [ ] Aviso ao aluno quando a nota sair (se tiver e-mail)
- [ ] Resumo diário de entregas pendentes
- [ ] **Lista de referências** por atividade (vários vídeos, links e arquivos de apoio)

### v3 — Conferência assistida por IA
- [ ] n8n lê a entrega (texto e arquivo) e gera **pré-correção**: nota sugerida + feedback sugerido
- [ ] Professor **aprova, ajusta ou rejeita** com um clique
- [ ] Rubricas de correção por atividade (critérios que a IA segue)

### v4 — Sistema auto-retroalimentado
- [ ] Geração de **novas atividades personalizadas** a partir do desempenho do aluno
- [ ] Trilhas adaptativas (reforço / desafio)
- [ ] Painel de métricas para o professor supervisionar o ciclo automático
- [ ] Limites e travas: o que a automação pode fazer sozinha e o que sempre exige aprovação humana

---

## 6. Pendências e riscos conhecidos

| Item | Situação | Impacto |
|---|---|---|
| E-mail (SMTP) no domínio | Adiado — não pode usar o domínio agora | Sem "Esqueci a senha"; notificações irão pelo Gmail via n8n |
| Plano gratuito do Supabase | 1 GB de arquivos no total, 50 MB por arquivo | Por isso arquivos pesados (MP4, MP3, ZIP) não são aceitos |
| Tipos de arquivo por curso | Não implementado (decisão: manter lista padrão leve) | Cursos de vídeo/programação precisarão de links externos ou plano pago |
| Testes automatizados | Só teste de exemplo | Regressões só são pegas em teste manual |
| Vulnerabilidades em dependências | 15 restantes (1 alta no Vite, só em desenvolvimento) | Baixo para produção; atualizar o Vite na próxima rodada |
| Servidor de desenvolvimento | Escuta em toda a rede (`host: "::"`) | Só em desenvolvimento; trocar para `localhost` |
| Atividades de teste | Vídeo de exemplo e entregas de teste na conta da professora | Limpar antes de abrir para a turma |

---

## 7. Checkpoint para a próxima conversa — entrevista de automação

Antes de começar a v2, fazer uma **entrevista curta** com a equipe para planejar a automação e as otimizações. Roteiro:

**Fluxo e volume**
1. Quantos alunos e cursos no piloto? Quantas entregas por semana vocês esperam?
2. Quem corrige hoje? Quanto tempo leva por entrega?
3. Qual o maior gargalo atual: criar atividades, corrigir, dar feedback ou acompanhar quem está atrasado?

**Notificações**
4. Quem deve ser avisado a cada entrega (um professor, todos, o professor do curso)?
5. Um e-mail por entrega ou um resumo por dia? Em que horário?
6. Querem também WhatsApp no futuro? Já usam alguma API de WhatsApp?

**Correção com IA**
7. Para quais cursos a IA pode pré-corrigir? Existem rubricas/critérios escritos?
8. A IA pode dar nota sozinha ou sempre precisa de aprovação do professor?
9. Que tom de feedback querem (formal, motivador, técnico)?

**Atividades geradas automaticamente**
10. Que tipo de atividade a IA poderia criar sozinha? De onde viria o conteúdo base?
11. Quais limites: quantas atividades novas por aluno por semana? Precisa aprovação antes de publicar?

**Integrações e dados**
12. O sistema de aulas atual tem API? Faz sentido puxar alunos/turmas de lá automaticamente?
13. Onde o n8n está hospedado (n8n Cloud ou servidor próprio)? Qual conta Gmail será usada?
14. Que métricas querem acompanhar (entregas no prazo, notas médias, engajamento)?

**Infraestrutura**
15. Há orçamento para o plano Pro do Supabase (arquivos maiores) e para a API de IA?

O resultado da entrevista vira o plano detalhado da **v2**, registrado nesta seção.
