# Facilit Hub — documento da ideia

> Documento único para reconstruir o Hub em outro ambiente sem perder a ideia.
> Reúne a visão, o que já existe (MVP 1), as decisões D-001 a D-014 (detalhe
> completo em [`DECISOES.md`](DECISOES.md)) e todas as ideias futuras já
> registradas. Escrito pelo dev-1 em 03/12/2026, a partir do que o Paulo
> aprovou entre 06/10 e 25/11/2026.

## 1. A ideia

O Facilit Hub é a plataforma interna da Facilitcorp para **centralizar e
acompanhar empresas, projetos, demandas, decisões, documentos e o andamento
das operações em um único ambiente**.

O problema: hoje a gestão depende de perguntar a alguém como está cada coisa.
O Hub dá aos gestores uma **visão executiva** — progresso, prazos, bloqueios e
entregas — e, numa fase futura, uma **IA que resume o que está acontecendo,
aponta riscos e destaca o que precisa de atenção**.

Frase-guia do MVP (D-012): *o gestor entra, vê todas as empresas do grupo,
abre uma, entende o que ela é (dados, links, ferramentas, responsáveis), vê os
projetos dela, abre um, sabe como está e qual é a próxima ação, e registra uma
atualização.* Funcional, simples e bem estruturado; nada de abstração para
problema que ainda não existe.

### Princípios (valem para qualquer reconstrução)

1. **O Hub registra o que se usa e onde acessar, nunca como entrar.** Não
   existe campo de senha ou credencial em lugar nenhum.
2. **Status, progresso e andamento são informados pelo gestor.** Nada de
   projeto é calculado automaticamente no MVP.
3. **O histórico não é cadastrado à mão:** é derivado de eventos gravados
   junto com cada mudança.
4. **Responsável é um ator** (pessoa, agente de IA ou automação). Login é só
   uma credencial ligada a um ator do tipo pessoa.
5. **Uma organização raiz, várias empresas dentro dela:** a gestão precisa
   ver as empresas do grupo juntas.
6. **A IA nunca trava a tela:** mostra a última análise salva, gera em
   segundo plano, e o fornecedor do modelo é trocável por configuração.
7. **Autorização de verdade é do servidor e do banco;** o front só reflete.
8. **Repositório público:** nenhum dado real, nenhum segredo no código.

## 2. Conceitos do domínio

| Conceito | O que é |
|---|---|
| Organização | A Facilitcorp é a raiz. Todo dado pertence a uma organização (D-006) |
| Empresa | Telensat, Rastremix, Mobiliza, TERA, ClicToc etc. São empresas **dentro** da organização, não tenants separados. Pode ter empresa-mãe (sub-empresa) |
| Projeto | Sempre ligado a uma empresa. Tem status, fase, prioridade, progresso manual, prazo, objetivo e próxima ação |
| Atualização | Nota de andamento escrita pelo gestor no projeto, com autor e data. Só se acrescenta |
| Documento | No MVP, link (nome, tipo, URL, observação) ligado a um projeto |
| Ator | Quem pode ser responsável ou autor: `pessoa`, `agente` de IA ou `automacao` (D-007) |
| Usuário | Credencial de login de um ator `pessoa`. Agente e automação não têm login |
| Evento | Registro imutável de cada mudança. A timeline/histórico é derivada dele (D-009) |

## 3. O que já existe (MVP 1)

No ar desde 25/11/2026. 11 PRs integrados, contrato OpenAPI v0.8.0.

**Menu:** Hoje na Facilitcorp · Empresas · Projetos · Documentos · Usuários (só administrador).

- **Hoje na Facilitcorp (Home):** só contagens — empresas, projetos ativos,
  bloqueados, próximos do prazo (até 7 dias, inclui atrasados) e concluídos
  recentemente (últimos 30 dias). Cada número abre a lista de projetos com o
  filtro equivalente. As janelas são configuração do back.
- **Empresas:** lista e página da empresa, que responde de relance o que ela
  é, a situação, os responsáveis, os canais e os projetos.
  - Identificação: nome, nome fantasia, razão social, logo, capa, slogan,
    descrição curta e completa, segmento, status.
  - Dados: CNPJ (só dígitos, dígito verificador conferido), endereço,
    telefone, WhatsApp, e-mail, outros contatos, observações internas.
    **Não é ERP.**
  - Links e canais (lista): site, Instagram, Facebook, LinkedIn, YouTube,
    WhatsApp, Google Perfil, TikTok, outro — com nome, URL e ativo.
  - Sistemas e ferramentas (lista): nome, categoria, descrição, link,
    observação, status (`em_uso`, `em_implantacao`, `descontinuada`).
  - Contatos (pessoas externas, sem login, não são atores) e responsáveis
    (atores, com papel).
  - Status: `em_estruturacao` (padrão), `ativa`, `pausada`, `inativa`.
  - Logo e capa: PNG/JPEG/WebP (nunca SVG), até 2 MB / 5 MB, guardados no
    Postgres e servidos pela API com sessão (D-013).
- **Projetos:** nome, empresa, objetivo, descrição, status, fase,
  responsável, prioridade, progresso 0–100 **informado pelo gestor**, início,
  prazo, próxima ação (uma linha) e última atualização.
  - Status: `nao_iniciado` (padrão), `em_andamento`, `bloqueado`, `pausado`,
    `concluido`, `cancelado`.
  - Fase: `descoberta` (padrão), `planejamento`, `execucao`, `validacao`,
    `entrega`.
  - Nada é calculado automaticamente no MVP.
- **Atualizações:** notas de andamento; a mais recente vira a "última
  atualização" do projeto.
- **Documentos:** links ligados a projeto, no menu e na aba do projeto.
- **Histórico:** eventos `company.created`, `company.updated`,
  `project.created`, `project.updated`, `project.blocked`,
  `project.unblocked`, `document.added`.
- **Contas (D-014):** papéis `administrador`, `gestor`, `membro`. Só o
  administrador cria e edita contas, com senha provisória que a pessoa é
  obrigada a trocar no primeiro acesso. Recuperar senha = administrador define
  nova provisória. Ninguém rebaixa ou desativa a si mesmo; a organização
  nunca fica sem administrador ativo.

**Regra de ouro de conteúdo:** nenhum campo de senha ou credencial em lugar
nenhum do Hub. Ele registra o que se usa e onde acessar, nunca como entrar
(URL com `usuario:senha@` é recusada).

## 4. Arquitetura e regras técnicas (para reconstruir igual)

- **Monólito modular** no back, **SPA** no front, um único serviço que serve
  os dois no mesmo domínio (sem CORS). Sem microsserviços (D-002).
- **Back:** Node.js 22, TypeScript, PostgreSQL como fonte da verdade,
  migrations versionadas, API REST, validação forte das entradas (D-004).
- **Front:** React 19, Vite, TypeScript strict, Tailwind 4, shadcn/Radix,
  TanStack Query, React Router, React Hook Form, Zod, Recharts, Vitest,
  Testing Library, Playwright. Componente nunca chama `fetch` direto (D-003).
- **OpenAPI é o contrato oficial**; os tipos do front são gerados dele.
- **Sessão:** cookie `__Host-` HttpOnly, Secure, SameSite=Strict; toda
  escrita confere o cabeçalho `Origin` (403 se ausente/diferente) (D-005).
- **Isolamento por organização:** toda tabela tem `organizacao_id`; a
  organização vem da sessão, nunca do front; além do filtro no back, o
  Postgres aplica RLS, e o servidor recusa subir com usuário de banco
  superusuário ou com BYPASSRLS (D-006).
- **Autorização real sempre no back**; o front só reflete as permissões
  (`empresas.ler/criar/editar`, `projetos.ler/criar/editar/atualizar`,
  `documentos.ler/editar`, `atores.ler`, `eventos.ler`, `usuarios.gerir`).
- **Atribuição sempre a ator**, nunca a usuário; ator inativo fica no
  histórico mas não recebe atribuição nova (D-007).
- **Eventos no Postgres, sem broker:** tabela só de inserção, gravada na
  mesma transação da mudança (outbox). Consumidores leem por cursor (D-009).
- **Repositório público (D-001):** nenhum dado real nem segredo no código;
  `.env.example` só com nomes; gitleaks na esteira.

## 5. Ideias futuras (planejadas, nada implementado)

### Próxima rodada (pedidos do Paulo em 25/11/2026)
1. **Documentos ligados direto à empresa**, sem projeto: manual de marca,
   logos, apresentação institucional, PDFs, planejamento, documentos
   comerciais e internos, materiais de referência.
2. **Esconder por padrão** empresas inativas e projetos cancelados nas listas.
3. **Arquivar/excluir administrativamente** empresas e projetos pela tela,
   sem operação manual no banco.

### Gestão operacional
- **Demandas e tarefas** dentro dos projetos (saíram do MVP 1 pela D-012),
  com responsáveis, prazos e eventos `demand.created` e `task.completed`.
- **Decisões** registradas e aprovadas no Hub (`decision.created`,
  `decision.approved`), com autor.
- **Timeline** completa por empresa e projeto, derivada dos eventos.
- Dependências entre projetos/demandas, workflow de aprovação.
- Upload de documentos (arquivos em bucket com URL assinada, sem mudar o
  contrato do front — D-013).
- Dashboards e relatórios avançados; financeiro; notificações externas.
- Recuperação de senha por e-mail e login Google Workspace (D-014).

### Facilit AI (D-008)
- IA que **resume** o que acontece, **aponta riscos** e **destaca o que
  precisa de atenção** por empresa e projeto.
- **Project Pulse** e **Health Score** inteligentes; **previsão de atraso**;
  alertas preditivos; busca semântica.
- Regras já decididas para quando for construída:
  - Nenhuma tela espera resposta de modelo: o front pede a análise (202) e
    mostra a última salva. A geração roda em segundo plano, numa fila no
    Postgres disparada por evento ou agenda.
  - Cada análise guarda data, fontes usadas, provedor e modelo, confiança em
    faixa (`baixa`/`media`/`alta`), versão do prompt e até qual evento foi
    considerada (para marcar como desatualizada).
  - Sem acoplamento a fornecedor: interface interna de provedor com
    adaptadores; qual usar é configuração.
  - A IA classifica, resume e aponta riscos **dentro do fluxo do produto**.
    Agente autônomo é da plataforma; o Hub só o registra como ator e recebe
    os eventos dele.

### Integrações
- **GitHub:** leitura de commits e deploys para mostrar andamento real dos
  projetos de software.
- **Sinal de vida de agentes** (`agent.heartbeat`): atualiza o último sinal
  do ator, fica fora da timeline por padrão, retenção de 30 dias.
- Automações avançadas a partir dos eventos.

## 6. O que foi descartado, e por quê

| Descartado | Motivo |
|---|---|
| Cada empresa como tenant separado | Separaria dados que a gestão precisa ver juntos |
| API em domínio separado com CORS | Abre porta para CSRF e exige token extra, sem ganho |
| Responsável como usuário ("usuário fantasma" para agente) | Mistura login com atribuição |
| Chamar o modelo de IA na requisição da tela | Trava a tela, multiplica custo, depende do fornecedor |
| Kafka/RabbitMQ | Mais um componente sem volume que justifique |
| Campo `saude` do projeto | O status `bloqueado` cobre o caso |
| Status de empresa `em_implantacao` | Coberto por `em_estruturacao` |
| Bucket para logo e capa no MVP | Exigia infra nova só para servir imagem |
