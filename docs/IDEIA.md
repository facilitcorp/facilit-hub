# Facilit Hub — a ideia do projeto

> Documento de visão. Reúne o que o Hub é, por que existe, o que já foi
> construído e **todas** as ideias guardadas para as próximas fases, para que o
> projeto possa ser retomado ou reconstruído em outro ambiente sem perder nada.
> O detalhe de cada escolha, com o motivo e o que foi descartado, está em
> [`DECISOES.md`](DECISOES.md) (D-001 a D-014). O contrato da API está em
> [`api/openapi.yaml`](../api/openapi.yaml).

## 1. O problema

A Facilitcorp é um grupo com várias empresas, cada uma com vários projetos.
Hoje, para saber como as coisas estão, o gestor precisa **perguntar**: em
conversa, em planilha, em grupo de mensagem. Não existe um lugar único que
responda, de relance:

- quais empresas o grupo tem e em que situação está cada uma;
- quais projetos estão andando, quais estão parados e por quê;
- quem é responsável por quê;
- o que vence nos próximos dias;
- o que mudou desde a última vez que olhei.

## 2. A ideia

O **Facilit Hub** é a plataforma interna da Facilitcorp para **centralizar e
acompanhar empresas, projetos, demandas, decisões, documentos e o andamento
das operações em um único ambiente**.

Foco em **gestão**: visão executiva para os gestores, acompanhamento de
progresso, prazos, bloqueios e entregas. No futuro, uma **IA** que resume o que
está acontecendo, identifica riscos e destaca o que precisa de atenção, para
que o acompanhamento não dependa só de perguntar a alguém.

A cadeia que o Hub organiza:

```
empresas → projetos → demandas → responsáveis → prazos → andamento → decisões → histórico
```

### O fluxo que tem de funcionar (critério do MVP 1)

O gestor entra, vê todas as empresas do grupo, abre uma, entende o que ela é
(dados, links, ferramentas, responsáveis), vê os projetos dela, abre um, sabe
como está e qual é a próxima ação, e registra uma atualização.

**Funcional, simples e bem estruturado.** Nada de abstração para problema que
ainda não existe.

## 3. Princípios (valem para qualquer reconstrução)

1. **O Hub registra o que se usa e onde acessar, nunca como entrar.** Não
   existe campo de senha ou credencial em lugar nenhum. URL com
   `usuario:senha@` é recusada.
2. **Status, progresso e andamento são informados pelo gestor.** Nada de
   projeto é calculado automaticamente no MVP.
3. **O histórico não é cadastrado à mão.** A linha do tempo é derivada de
   eventos gravados junto com cada mudança.
4. **Responsável é um ator**, que pode ser pessoa, agente de IA ou automação.
   Login é só uma credencial ligada a um ator do tipo pessoa.
5. **Uma organização raiz, várias empresas dentro dela.** As empresas do grupo
   não são clientes isolados: a gestão precisa vê-las juntas.
6. **A IA nunca trava a tela.** A tela mostra a última análise salva; a geração
   roda em segundo plano, e o fornecedor do modelo é trocável por configuração.
7. **Autorização de verdade é do servidor e do banco.** O front só reflete as
   permissões recebidas.
8. **Repositório público:** nenhum dado real, nenhum segredo, nada interno no
   código.

## 4. Modelo do negócio

| Conceito | O que é |
|---|---|
| **Organização** | A Facilitcorp, raiz de tudo. Todo dado pertence a uma organização e o isolamento é feito no banco. O modelo já aceita outras organizações sem migração |
| **Empresa** | Cada empresa do grupo. Pode ter sub-empresas dentro da mesma organização |
| **Projeto** | Sempre de uma empresa. Tem responsável, status, fase, prioridade, progresso e prazo |
| **Atualização** | Nota de andamento escrita pelo gestor, com autor e data. Só se acrescenta |
| **Documento** | No MVP, um link (nome, tipo, URL, observação) ligado a um projeto |
| **Ator** | Quem pode ser responsável: `pessoa`, `agente` ou `automacao`. Ator inativo continua no histórico, mas não recebe atribuição nova |
| **Usuário** | Conta de login de uma pessoa, com papel: `administrador`, `gestor` ou `membro` |
| **Evento** | Registro imutável de cada mudança, base da linha do tempo |
| **Contato** | Pessoa externa da empresa. Não tem login e não é ator |

### Empresa

- **Identificação:** nome, nome fantasia, razão social, logo, capa, slogan,
  descrição curta e completa, segmento.
- **Status:** `em_estruturacao` (padrão, sendo preparada), `ativa`, `pausada`,
  `inativa`.
- **Dados:** CNPJ (dígito verificador conferido), endereço, telefone,
  WhatsApp, e-mail, outros contatos, observações internas. Não é ERP.
- **Links e canais:** lista com tipo (site, Instagram, Facebook, LinkedIn,
  YouTube, WhatsApp, Google Perfil, TikTok, outro), nome, URL e se está ativo.
- **Sistemas e ferramentas:** nome, categoria, descrição, link, observação e
  situação (`em_uso`, `em_implantacao`, `descontinuada`).
- **Responsáveis** (atores, com papel) e **projetos vinculados**, com totais.
- A página da empresa responde de relance: o que é, qual a situação, quem
  responde por ela, quais os canais e quais projetos tem.

### Projeto

- Nome, empresa, objetivo, descrição, responsável, prioridade, progresso
  (0–100, manual), início, prazo, **próxima ação** (uma linha) e última
  atualização.
- **Status** (como está): `nao_iniciado` (padrão), `em_andamento`,
  `bloqueado`, `pausado`, `concluido`, `cancelado`.
- **Fase** (em que etapa): `descoberta` (padrão), `planejamento`, `execucao`,
  `validacao`, `entrega`.

### Papéis

| Papel | Pode |
|---|---|
| `administrador` | Tudo, mais criar e gerir contas |
| `gestor` | Criar e editar empresas e projetos |
| `membro` | Ler e registrar andamento |

## 5. O que já foi construído (MVP 1)

Menu: **Hoje na Facilitcorp · Empresas · Projetos · Documentos** (+ Usuários,
para o administrador).

| Parte | Situação |
|---|---|
| Login, sessão, limite de tentativas | Pronto |
| Isolamento por organização no banco (RLS) | Pronto |
| Hoje na Facilitcorp: totais de empresas, ativos, bloqueados, prazo em até 7 dias, concluídos em 30 dias — cada número abre a lista filtrada | Pronto |
| Empresas: lista, ambiente da empresa, logo e capa, links, ferramentas, contatos, responsáveis | Pronto |
| Projetos: lista geral e por empresa, ambiente do projeto | Pronto |
| Atualizações de andamento | Pronto |
| Documentos (links) por projeto e no menu | Pronto |
| Usuários: contas com senha provisória e troca obrigatória no primeiro acesso | Pronto |
| Eventos gravados a cada mudança (base da linha do tempo) | Pronto |
| Publicação em um serviço só, com cabeçalhos de segurança | Pronto |

Ordem em que foi feito: P1 fundação + login · P2 empresas · P3 ambiente da
empresa · P4 projetos · P5 ambiente do projeto · P6 atualizações · P7 Home ·
P8 documentos · contas de usuário.

## 6. Ideias guardadas para as próximas fases

Nada daqui está implementado. Está aqui para não se perder.

### 6.1 Demandas, tarefas e decisões

- **Demandas e tarefas** dentro do projeto, com responsável e prazo — o elo que
  falta na cadeia empresa → projeto → demanda.
- **Decisões** registradas e aprovadas no próprio Hub, com autor
  (eventos `decision.created` e `decision.approved` já previstos).
- **Dependências** entre projetos e demandas.
- **Workflow** de aprovação.

### 6.2 Facilit AI (resumos, riscos e atenção)

Desenho já fechado (D-008), para quando for a hora:

- Três tipos de análise: **resumo** (o que está acontecendo), **riscos** e
  **atenção** (o que precisa de alguém agora). Alvo: empresa, projeto ou o
  grupo inteiro.
- A tela nunca espera o modelo: pede a análise (resposta 202), acompanha a
  solicitação e mostra a última análise salva, ou "ainda não há análise".
- As gerações rodam numa fila no próprio Postgres, disparadas por evento ou por
  agenda. Pedido repetido enquanto há um pendente devolve o mesmo pendente.
- Cada análise guarda: data, **fontes usadas** (para o gestor conferir),
  fornecedor e modelo, **confiança em faixa** (baixa, média, alta — nunca um
  número falso como "0,87"), versão do prompt e o último evento considerado,
  para marcar como **desatualizada** quando algo mudar depois.
- Fornecedor trocável: o módulo de IA tem uma interface interna e cada
  fornecedor é um adaptador escolhido por configuração.
- Escopo: a IA classifica, resume e aponta riscos dentro do produto. Agente
  autônomo é da plataforma; o Hub só o registra como ator e recebe os eventos
  dele.
- O rascunho de contrato das análises está no commit `ca8c7be` (contrato
  v0.4.0).

### 6.3 Saúde dos projetos

- **Project Pulse** e **Health Score**: indicador de saúde calculado a partir
  do andamento real (atualizações, prazos, bloqueios).
- **Previsão de atraso** e **alertas preditivos**.

### 6.4 Integrações e agentes

- **GitHub:** ler commits, PRs e publicações para mostrar o andamento técnico
  sem ninguém precisar escrever.
- **Sinal de vida de agentes** (`agent.heartbeat`): agentes e automações
  avisam que estão ativos; fica fora da linha do tempo e atualiza o "último
  sinal" do ator. Proposta: guardar só 30 dias.
- Automações avançadas e orquestração de agentes (da plataforma, registradas
  no Hub como atores).

### 6.5 Visão, comunicação e arquivos

- **Linha do tempo** visível por empresa e por projeto (os eventos já estão
  sendo gravados).
- **Dashboards e relatórios avançados.**
- **Notificações externas** (e-mail, mensagem).
- **Busca semântica** em projetos, atualizações e documentos.
- **Upload de documentos** (hoje só links), migrando arquivos para
  armazenamento com URL assinada sem mudar o contrato do front.
- **Financeiro.**
- **Recuperação de senha por e-mail** e **login com Google Workspace**.

### 6.6 Eventos previstos

`project.created`, `project.updated`, `demand.created`, `task.completed`,
`decision.created`, `decision.approved`, `project.blocked`,
`project.unblocked`, `document.added`, `agent.heartbeat`. Os identificadores
são estáveis: só se acrescentam, nunca mudam.

## 7. Como foi construído (referência técnica)

- **Front:** React 19, Vite, TypeScript strict, Tailwind 4, shadcn/Radix,
  TanStack Query, React Router, React Hook Form, Zod.
- **Back:** Node.js 22, TypeScript, PostgreSQL com migrations versionadas, API
  REST. Monólito modular, sem microsserviços.
- **Contrato:** OpenAPI é a fonte oficial; os tipos do front são gerados dele.
- **Sessão:** cookie HttpOnly no mesmo domínio, sem CORS; toda escrita confere
  a origem.
- **Eventos:** tabela só de inserção no Postgres, gravada na mesma transação da
  mudança. Sem Kafka ou RabbitMQ nesta fase.
- **Imagens:** logo e capa no próprio Postgres, servidas pela API com a
  sessão.

Para reconstruir em outro ambiente, o mínimo é: este documento, o
`DECISOES.md`, o `api/openapi.yaml` e as migrations em
`server/src/migracoes/`. Com eles, a ideia, as regras e o modelo de dados
estão completos.
