---
name: changelog
description: Use esta skill sempre que o usuário pedir para criar, atualizar, promover release, bumpar versão ou consultar o changelog de qualquer projeto — software (CHANGELOG.md na raiz do repo, com SemVer e data ISO YYYY-MM-DD) ou documentação/wiki (changelog.md, sem SemVer, com data DD/MM/YYYY). Triggers incluem qualquer menção a "changelog", "CHANGELOG.md", "registrar mudança", "logar alteração", "release", "bump de versão", "promover Unreleased", "criar entrada no changelog", "atualizar versão do projeto", o comando slash `/changelog`, ou pedidos para documentar o que foi feito num projeto após uma mudança. A skill é agnóstica a linguagem e framework, detecta automaticamente o tipo de projeto (software vs wiki) pela presença de manifest e segue Keep a Changelog 1.1.0 + SemVer 2.0.0 para software, ou a adaptação por data para wiki. Aplique esta skill mesmo quando o usuário não disser "use a skill" — se o pedido envolve escrever no changelog de qualquer projeto, estas regras se aplicam.
license: MIT
metadata:
  author: claudiosoaresdev
  version: "1.0.0"
---

# Changelog — Skill de Registro de Mudanças e Versionamento

Esta skill define como criar, atualizar e manter changelogs em qualquer projeto. Cobre dois modos de operação distintos, baseados nas fontes de verdade do vault Obsidian do usuário:

- **`wiki/changelog/changelog.md`** — guia de referência sobre estrutura de changelog (Keep a Changelog adaptado).
- **`wiki/changelog/versionamento.md`** — guia de referência sobre SemVer e procedimento de release.

Toda operação sobre changelog **deve** seguir as regras desta skill sem exceção.

---

## Quando esta skill é invocada

- Comando slash explícito: `/changelog`
- Pedidos diretos: "atualiza o changelog", "registra essa mudança no CHANGELOG", "promove uma release", "bumpa a versão", "cria o CHANGELOG desse projeto"
- Pedidos implícitos após uma operação: "agora loga isso", "documenta o que fizemos", "adiciona ao changelog"
- Consulta: "qual é a versão atual?", "mostra o changelog", "o que tem em [Unreleased]?"

**Importante:** Esta skill **substitui** a responsabilidade de changelog que antes ficava em `wiki-obsidian`. A skill `wiki-obsidian` agora trata apenas de conteúdo da wiki (documentos, indexes, frontmatter, wikilinks). Quando uma operação de wiki precisa ser registrada num changelog, é responsabilidade do usuário invocar `/changelog` em seguida — ou orquestrar as duas skills numa mesma instrução.

---

## Detecção de modo

Ao ser invocada num projeto, a skill identifica o **modo** observando o contexto:

| Sinal | Modo |
|------|------|
| Existe `package.json`, `pyproject.toml`, `Cargo.toml`, `pom.xml`, `*.csproj`, `go.mod`, etc. | **software** |
| Existe `CHANGELOG.md` (maiúsculo) na raiz do projeto | **software** |
| Estamos dentro do vault Obsidian e o arquivo alvo é `changelog.md` (minúsculo) na raiz do vault | **wiki** |
| O usuário pediu explicitamente "wiki" ou "documentação" | **wiki** |
| Em caso de dúvida | **perguntar ao usuário** |

A skill **nunca** assume modo sem ter certeza. Se o diretório atual não tem manifest nem CHANGELOG nem é a raiz de vault, perguntar:
> "Esse projeto é (a) software com SemVer ou (b) documentação/wiki sem versionamento?"

---

## Regras comuns aos dois modos

Estas regras valem em **ambos** os modos. As diferenças aparecem em "Modo software" e "Modo wiki" abaixo.

### Princípio: ordem cronológica reversa em três níveis

A convenção **"mais recentes no topo, mais antigas embaixo"** vale em três níveis simultâneos:

1. **Entradas de versão/data** — `[Unreleased]` sempre no topo. Logo abaixo, a versão (ou data) mais recente, e assim por diante até a mais antiga no fim.
2. **Categorias dentro de uma mesma entrada** — as categorias (`Added`, `Changed`, `Fixed`, etc.) são ordenadas pela **cronologia real** em que as mudanças aconteceram: a categoria cuja última mudança é mais recente fica acima. **Não é ordem alfabética** nem a ordem canônica do Keep a Changelog.
3. **Itens dentro de uma categoria** — o item mais recente no **topo** da lista, o mais antigo no fim.

**Regra mental:** lendo de cima para baixo, você anda do presente para o passado.

#### Ao adicionar uma entrada nova de data/versão

Inserir imediatamente abaixo de `[Unreleased]` (que sempre permanece no topo).

#### Ao adicionar um item a uma entrada existente

- Se a categoria já existe → inserir o item no **topo da lista** dela.
- Se a categoria não existe na entrada → criá-la **acima** das categorias já presentes (porque a mudança nova é mais recente que as anteriores).

### Categorias disponíveis (vocabulário Keep a Changelog)

| Categoria | Quando usar |
|-----------|-------------|
| `Added` | Novas funcionalidades, documentos, pastas, endpoints, recursos |
| `Changed` | Mudanças em funcionalidade/conteúdo já existente |
| `Deprecated` | Funcionalidade marcada para remoção futura |
| `Removed` | Funcionalidade ou conteúdo retirado |
| `Fixed` | Correção de bug |
| `Security` | Correção de vulnerabilidade |

**Modo wiki** usa apenas `Added`, `Changed`, `Removed` — ignora `Deprecated`, `Fixed`, `Security`.

**Modo software** usa todas as categorias quando aplicável, e adiciona `### ⚠️ Breaking Changes` no topo da entrada quando há quebras.

### Seção `[Unreleased]`

- Sempre presente, sempre no topo (logo após o cabeçalho do arquivo).
- Acumula mudanças que ainda não receberam número/data de release.
- **Nunca remover** — após promover, criar nova `[Unreleased]` vazia acima.

### Wikilinks e citações no changelog

- **Modo wiki:** todo item deve linkar o arquivo afetado com wikilink no formato `[[wiki/caminho/00-do-arquivo|Texto exibido]]`. **Preserve o prefixo numérico** (`00-`, `01-`, …) no path, já que esse é o nome real do arquivo. Para o texto exibido, prefira a versão sem prefixo para legibilidade.
- **Modo software:** itens podem citar arquivos, módulos, PRs, issues ou commits. Wikilinks só fazem sentido se o repositório tem renderização compatível (Obsidian, alguns wikis). Em projetos de código comuns, prefira:
  - Caminhos relativos em `code`: `src/auth/auth.service.ts`
  - Links de PR/issue: `(#123)`
  - Hashes curtos de commit: `(abc1234)` se relevante

### Ordem das operações ao atualizar o changelog

1. **Ler o changelog existente** — se não existir, criar a partir do template apropriado.
2. **Identificar a categoria** correta para cada item.
3. **Determinar a entrada-alvo** — `[Unreleased]` para mudanças em desenvolvimento; data ou versão específica se for promoção de release.
4. **Inserir respeitando a regra dos três níveis** — item novo no topo da categoria; categoria nova acima das anteriores na entrada; entrada nova abaixo de `[Unreleased]`.
5. **Confirmar com o usuário** se a mudança parece grande (10+ itens) ou se envolve breaking changes.
6. **Resumir o que foi escrito** ao final.

---

## Modo software (projetos de código)

### Padrão de arquivo

- Nome: `CHANGELOG.md` (maiúsculo) na **raiz do repositório**.
- Versionamento: **Semantic Versioning 2.0.0** (`MAJOR.MINOR.PATCH`).
- Data: **ISO `YYYY-MM-DD`** (ex: `2026-05-11`).

### Cabeçalho padrão

```markdown
# Changelog

Todas as mudanças notáveis deste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/),
e este projeto adere ao [Semantic Versioning](https://semver.org/lang/pt-BR/).

> **Versão atual:** `X.Y.Z` — última release em `YYYY-MM-DD`.
> **Próxima versão prevista:** acumulando em `[Unreleased]`.

## [Unreleased]

### Added
-

### Changed
-

### Fixed
-
```

O bloco `> **Versão atual:** ...` é **obrigatório** e deve ser atualizado a cada release.

### A versão deve ser explícita em três lugares

Um projeto bem versionado mostra a versão atual sem ambiguidade:

1. **Manifest** — `package.json`, `pyproject.toml`, `Cargo.toml`, etc. — fonte de verdade técnica.
2. **`CHANGELOG.md`** — bloco "Versão atual" + primeira entrada datada (logo abaixo de `[Unreleased]`).
3. **Tag git** — `vX.Y.Z` apontando para o commit da release.

Boas práticas adicionais (opcionais): header `X-App-Version` da API, badge no README, banner "about" da UI.

**Regra mental:** se precisa abrir mais de um arquivo para descobrir a versão rodando, ela não está explícita o suficiente.

### Como bumpar versão (SemVer 2.0.0)

| Componente | Quando incrementar | Reseta |
|------------|-------------------|--------|
| **MAJOR** (`X.0.0`) | Mudança **incompatível** (breaking change) — endpoint removido, contrato quebrado, payload renomeado | MINOR=0, PATCH=0 |
| **MINOR** (`x.Y.0`) | Nova funcionalidade **compatível** com a anterior | PATCH=0 |
| **PATCH** (`x.y.Z`) | Correção de bug **compatível**; nenhuma feature nova | — |

**Pré-releases:** `1.0.0-alpha`, `1.0.0-beta.2`, `1.0.0-rc.1` (sufixo após `-`).
**Build metadata:** `1.0.0+20260428.abcdef0` (sufixo após `+`, ignorado para precedência).

**Versão `0.y.z` (zero-major):** enquanto MAJOR é `0`, a API é considerada **instável**. Convenção:
- `0.MINOR` faz papel de MAJOR (breaking pode acontecer entre `0.1` e `0.2`).
- `0.x.PATCH` para correções.
- Sair de `0.x.y` para `1.0.0` é o sinal "API pública estável".

### Mapeamento categoria → bump

| Categoria do changelog | Bump mínimo |
|-----------------------|-------------|
| `### ⚠️ Breaking Changes` ou `Removed` (de API pública) | **MAJOR** |
| `Added` | **MINOR** |
| `Changed` (sem quebra) | **MINOR** |
| `Fixed` | **PATCH** |
| `Security` | **PATCH** (ou MINOR/MAJOR se exigir mudança de API) |
| `Deprecated` | **MINOR** (a remoção em si vira MAJOR depois) |

Se uma release acumula múltiplas categorias, o bump efetivo é o **maior** dos individuais. Ex: 3 `Fixed` + 1 `Added` = MINOR.

### Procedimento de release (passo a passo)

Quando o usuário pedir "promover release" ou similar:

1. **Decidir o bump** — examinar todos os itens em `[Unreleased]` e aplicar a tabela acima. Confirmar com o usuário o número antes de seguir.
2. **Atualizar manifest** — `package.json` ou equivalente com a nova versão.
3. **Renomear `[Unreleased]`** no `CHANGELOG.md` para `[X.Y.Z] - YYYY-MM-DD`.
4. **Criar nova `[Unreleased]`** vazia no topo, com as 3-4 categorias padrão.
5. **Atualizar o bloco "Versão atual"** do cabeçalho.
6. **Atualizar links de comparação** no fim do arquivo (se houver):
   ```markdown
   [Unreleased]: https://github.com/u/p/compare/v1.4.2...HEAD
   [1.4.2]: https://github.com/u/p/compare/v1.4.1...v1.4.2
   ```
7. **Sugerir o commit** com mensagem `chore(release): vX.Y.Z`.
8. **Sugerir a tag**: `git tag -a vX.Y.Z -m "Release X.Y.Z"`.
9. **Sugerir o push** com `--follow-tags`.

A skill **executa** os passos 2 a 6. Os passos 7-9 são **sugeridos** ao usuário (ele executa o git manualmente, ou pede para a skill rodar via shell se for o caso).

### Sinalização de Breaking Changes

Toda release MAJOR (ou versão `0.MINOR.0` com quebra em zero-major) deve:

1. Ter seção própria `### ⚠️ Breaking Changes` no **topo** da entrada da versão (acima de Added/Changed/etc.).
2. Listar **cada item** com: o que mudou, como migrar (1-3 linhas), link para guia se houver.
3. Ser destacada também no bloco "Versão atual" do cabeçalho.

Exemplo:

```markdown
## [2.0.0] - 2026-04-10

### ⚠️ Breaking Changes
- Endpoint `/api/v1/users` removido. Migre para `/api/v2/users` (mesmo schema).
- Parâmetro `user_id` renomeado para `userId` em toda a API REST.

### Removed
- Suporte ao Node.js 14 (mínimo agora 18).

### Added
- Endpoint `/api/v2/users/search` com filtros.
```

### Versão durante desenvolvimento (entre releases)

Enquanto há código não-released no `main`/`master`:

- O manifest pode permanecer na **última versão publicada** — recomendado para projetos com publicação manual.
- Ou usar sufixo de pré-release (`1.5.0-dev.0`) — recomendado para CI/CD com publicação automatizada.

**Nunca** deixar o manifest com versão "futura" sem pré-release. Manifest em `1.5.0` enquanto a release publicada ainda é `1.4.2` é mentira.

### Checklist de release (modo software)

- [ ] Manifest atualizado para nova versão?
- [ ] `CHANGELOG.md`: `[Unreleased]` virou `[X.Y.Z] - YYYY-MM-DD`?
- [ ] `CHANGELOG.md`: nova `[Unreleased]` vazia criada no topo?
- [ ] `CHANGELOG.md`: bloco "Versão atual" atualizado?
- [ ] Bump segue SemVer (maior categoria presente)?
- [ ] Breaking changes destacadas com `### ⚠️`?
- [ ] Tag `vX.Y.Z` sugerida ao usuário?

### Antipadrões (modo software)

- ❌ **Versão "fantasma"** — manifest em `1.0.0` mas changelog ainda em `[Unreleased]`.
- ❌ **Bump silencioso** — subir MAJOR sem listar breaking changes.
- ❌ **Datas relativas** ("ontem", "semana passada") — sempre ISO `YYYY-MM-DD`.
- ❌ **Pular versões sem motivo** — ir de `1.2.0` direto para `1.2.5` pulando 3 patches que não existem.
- ❌ **Reescrever versão já publicada** — uma vez tagueada, é imutável. Correções viram nova versão.
- ❌ **Versão atual escondida** — leitor não deveria precisar rolar.

---

## Modo wiki (documentação)

### Padrão de arquivo

- Nome: `changelog.md` (minúsculo) na **raiz do vault Obsidian**.
- Versionamento: **por data**, não por SemVer.
- Data: **`DD/MM/YYYY`** (ex: `11/05/2026`).

> **Aviso:** o arquivo `wiki/changelog/changelog.md` dentro do vault é um **guia de referência** (e também serve como exemplo operacional vivo). Não confundir com o changelog operacional real, que fica em `changelog.md` na **raiz** do vault.

### Cabeçalho padrão

```markdown
# Wiki Changelog

Todas as mudanças feitas na wiki serão registradas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/), adaptado para documentação em wiki (versionamento por data, não Semantic Versioning).

As mudanças são agrupadas nas categorias:
- **Added** — novos documentos, pastas ou seções criadas
- **Changed** — documentos ou seções atualizadas
- **Removed** — documentos ou seções removidas

Ordem das entradas: **mais recentes no topo, mais antigas embaixo** — vale para datas, para as categorias dentro de cada data e para os itens dentro de cada categoria. Ver `wiki/changelog/changelog.md` para detalhes.

## [Unreleased]

### Added
-

### Changed
-

### Removed
-
```

### Formato das entradas

```markdown
## [DD/MM/YYYY]

### Changed
- Item mais recente do dia
- Item feito antes deste

### Added
- Item mais antigo do dia (categoria criada antes da Changed)
```

### Entradas com rótulo descritivo

Quando uma data tem **múltiplas operações distintas**, ou uma operação grande/temática, é permitido adicionar rótulo após a data:

```markdown
## [04/05/2026 — Renomeação massiva da pasta Projetos]
```

Útil para distinguir múltiplas entradas no mesmo dia. Use apenas quando agregar valor real ao leitor.

### Wikilinks com prefixos numéricos

A skill `wiki-obsidian` exige que todo documento (exceto `index.md`) tenha prefixo numérico (`00-`, `01-`, `02-`…). Ao escrever entradas no changelog que referenciam esses arquivos:

- **Sempre inclua o prefixo** no path do wikilink: `[[wiki/devops/docker/01-dockerfile|Dockerfile]]`
- **No texto exibido**, use o pipe `|` para esconder o prefixo, deixando apenas o nome legível.
- Para `index.md`, não há prefixo: `[[wiki/devops/docker/index|Docker]]`.

Exemplos corretos:

```markdown
- Criada pasta [[wiki/devops/docker/index|Docker]] em `wiki/devops/` com 3 documentos:
  - [[wiki/devops/docker/00-comandos-basicos|Comandos básicos]] — referência rápida.
  - [[wiki/devops/docker/01-dockerfile|Dockerfile]] — instruções de build.
  - [[wiki/devops/docker/02-docker-compose|docker-compose]] — orquestração local.
```

### Passo a passo para atualizar (modo wiki)

1. Ler `changelog.md` na raiz do vault. Se não existir, criar com o template acima.
2. Verificar se já existe seção para a data de hoje (`DD/MM/YYYY`).
3. **Se existir**: adicionar itens na categoria apropriada, respeitando os três níveis (item novo no topo da categoria; categoria nova acima das outras, se for o caso).
4. **Se não existir**: criar nova seção no topo (logo abaixo de `[Unreleased]`) com a data de hoje.
5. Escrever cada item como wikilink do arquivo afetado (com prefixo) + breve descrição.

### Antipadrões (modo wiki)

- ❌ **Inserir item no fim da lista** quando o correto é o topo.
- ❌ **Ordenar categorias alfabeticamente** — categorias seguem ordem cronológica reversa.
- ❌ **Esquecer wikilink** — todo item deve linkar o arquivo afetado.
- ❌ **Omitir o prefixo numérico** no wikilink — o nome real do arquivo inclui o prefixo.
- ❌ **Mexer em `wiki/changelog/changelog.md`** achando que é o changelog operacional — esse é o guia de referência.
- ❌ **Usar data ISO** (`YYYY-MM-DD`) no modo wiki — wiki usa `DD/MM/YYYY`.
- ❌ **Tentar bumpar versão SemVer na wiki** — wiki não tem versão.

---

## Uso das ferramentas (MCP Obsidian para modo wiki)

Para o modo wiki, use o MCP do Obsidian:

| Ferramenta | Quando usar |
|------------|-------------|
| `obsidian_get_file_contents` | Ler `changelog.md` antes de atualizar |
| `obsidian_append_content` | Criar `changelog.md` se não existir; apendar item no fim de uma categoria existente |
| `obsidian_patch_content` | Inserir item no **topo** de uma categoria existente — `target_type=heading`, `target=## [DD/MM/YYYY]\n### Categoria`, `operation=prepend` |
| `obsidian_list_files_in_vault` | Confirmar localização da raiz do vault |

**Workaround conhecido — bug `obsidian_patch_content` com colchetes:** a ferramenta falha quando o path de heading-alvo contém ou passa por um heading com colchetes (`## [DD/MM/YYYY]`, `## [Unreleased]`). Estratégias por ordem de preferência:

1. **Tentar primeiro o `patch_content`** apontando para o heading mais específico possível (a categoria, `### Added` / `### Changed`). Às vezes funciona quando o heading-âncora direto não tem colchetes.
2. **Se falhar e o arquivo for pequeno** (até ~100 linhas, sem histórico extenso): usar `delete + append` — ler o arquivo, reconstruir em memória com a inserção, deletar (com confirmação explícita) e recriar.
3. **Se o arquivo for grande / com histórico importante** (centenas de linhas, muitas entradas datadas): **NÃO usar delete + recreate**. Em vez disso, gerar a versão atualizada do arquivo localmente e entregar ao usuário para substituição manual via copy-paste no Obsidian. Deletar e reescrever um arquivo histórico via API é desproporcional e arriscado — qualquer falha de rede ou interrupção pode destruir conteúdo. O changelog operacional na raiz do vault é o caso canônico desta categoria.

## Uso das ferramentas (modo software)

Para o modo software, use ferramentas de sistema de arquivos:

- `view` / `bash_tool` para ler o `CHANGELOG.md` e o manifest.
- `str_replace` para edições cirúrgicas (atualizar bloco "Versão atual", renomear `[Unreleased]` para `[X.Y.Z] - YYYY-MM-DD`, inserir item no topo de uma categoria).
- `create_file` quando o `CHANGELOG.md` não existe e precisa ser criado do zero.

Para edições estruturais (renomear `[Unreleased]`, criar nova `[Unreleased]` vazia, atualizar versão no manifest), prefira `str_replace` com blocos bem delimitados para evitar erros.

---

## Fluxo de invocação do comando slash `/changelog`

Quando o usuário invocar `/changelog`, o comportamento depende do contexto:

### `/changelog` sem argumentos

1. Detectar o modo (software vs wiki).
2. Ler o changelog atual (ou avisar que não existe).
3. Resumir: versão/data atual + o que está em `[Unreleased]`.
4. Perguntar o que o usuário quer fazer: adicionar item, promover release, criar do zero, etc.

### `/changelog <descrição da mudança>`

1. Detectar o modo.
2. Classificar a mudança em uma categoria (`Added`/`Changed`/`Fixed`/etc.).
3. Inserir na seção `[Unreleased]` da categoria correta, no topo da lista.
4. Confirmar ao usuário onde foi escrito.

### `/changelog release [bump]`

Modo software apenas. Bump pode ser `major`, `minor`, `patch`, ou explícito (`1.4.0`).

1. Examinar `[Unreleased]` e propor o bump (se omitido).
2. Confirmar a versão final com o usuário.
3. Executar o procedimento de release (passos 2-6 da seção "Procedimento de release").
4. Sugerir os comandos git (commit + tag + push) para o usuário executar.

### `/changelog init`

Cria o changelog do zero, com cabeçalho e `[Unreleased]` vazio, no formato apropriado ao modo detectado.

---

## Checklist antes de finalizar (qualquer modo)

- [ ] O modo correto foi detectado (software vs wiki)?
- [ ] O formato de data está correto? (ISO no software, `DD/MM/YYYY` na wiki)
- [ ] O item novo foi inserido no **topo** da categoria, não no fim?
- [ ] Se foi criada uma nova categoria ou data, ela está acima das anteriores (cronologia reversa)?
- [ ] `[Unreleased]` continua presente e no topo?
- [ ] No modo software: o bloco "Versão atual" reflete a release atual?
- [ ] No modo software com release: manifest, changelog e tag (sugerida) ficaram consistentes?
- [ ] No modo wiki: cada item tem wikilink do arquivo afetado, com prefixo numérico no path?
- [ ] O resumo para o usuário diz exatamente o que foi escrito e onde?

---

## Referências internas da skill

Esta skill é organizada em duas subpastas auxiliares, cada uma com seu próprio `index.md`:

- [[templates/index|templates/]] — Templates iniciais de `CHANGELOG.md` (software) e `changelog.md` (wiki).
- [[exemplos/index|exemplos/]] — Casos reais: promoção de release em software, entrada bem formada na wiki.

## Referências externas (autoridades do padrão)

- [Keep a Changelog 1.1.0](https://keepachangelog.com/pt-BR/1.1.0/)
- [Semantic Versioning 2.0.0](https://semver.org/lang/pt-BR/)
- [Conventional Commits](https://www.conventionalcommits.org/pt-br/)
- `wiki/changelog/changelog.md` (no vault) — guia de referência do usuário.
- `wiki/changelog/versionamento.md` (no vault) — guia de SemVer e procedimento de release do usuário.
