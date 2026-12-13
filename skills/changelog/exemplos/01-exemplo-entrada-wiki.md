# Exemplo — Entrada bem formada no changelog de wiki

Este exemplo mostra como uma operação típica de documentação na wiki vira uma entrada no `changelog.md` da raiz do vault. **Note os prefixos numéricos `00-`, `01-`, `02-` exigidos pela skill `wiki-obsidian`** — todos preservados nos wikilinks.

---

## Cenário

Em `11/05/2026`, o usuário pediu:
1. Criar pasta `wiki/devops/docker/` com 3 documentos (`00-comandos-basicos`, `01-dockerfile`, `02-docker-compose`) e index.
2. Adicionar wikilink cruzado em `wiki/projetos/irus-bank/index.md` para a nova pasta.
3. Atualizar `wiki/devops/index.md` para incluir a subpasta nova.

Tudo isso entra no changelog operacional como **uma única entrada** datada de `11/05/2026`.

---

## Antes (estado anterior do changelog)

```markdown
## [Unreleased]

### Added
-

### Changed
-

### Removed
-

## [04/05/2026 — Renomeação massiva da pasta Projetos]

### Changed
- ...
```

---

## Depois (entrada nova inserida)

```markdown
## [Unreleased]

### Added
-

### Changed
-

### Removed
-

## [11/05/2026]

### Changed
- Atualizado [[wiki/devops/index|index de DevOps]] adicionando `docker/` na seção Subpastas.
- Atualizado [[wiki/projetos/irus-bank/index|Irus Bank — Doc Técnica]] adicionando wikilink cruzado para [[wiki/devops/docker/index|Docker]] na seção "Assuntos relacionados".

### Added
- Criada pasta [[wiki/devops/docker/index|Docker]] em `wiki/devops/` com 3 documentos:
  - [[wiki/devops/docker/00-comandos-basicos|Comandos básicos]] — referência rápida dos comandos do dia-a-dia (`run`, `ps`, `exec`, `logs`, `build`).
  - [[wiki/devops/docker/01-dockerfile|Dockerfile]] — instruções de build, boas práticas de cache de layers, multi-stage.
  - [[wiki/devops/docker/02-docker-compose|docker-compose]] — orquestração local, networks, volumes, override por ambiente.

## [04/05/2026 — Renomeação massiva da pasta Projetos]

### Changed
- ...
```

---

## Por que ficou nessa ordem

### Nível 1 — Entradas de data

A entrada nova `[11/05/2026]` ficou **logo abaixo** de `[Unreleased]` e **acima** de `[04/05/2026 — ...]`. Cronologia reversa: presente em cima, passado embaixo.

### Nível 2 — Categorias dentro da data

Dentro de `[11/05/2026]`, a categoria `Changed` ficou **acima** de `Added` porque as atualizações de index aconteceram **depois** da criação da pasta nova (a ordem reflete a cronologia real da sessão de trabalho).

Se as operações tivessem ocorrido em ordem inversa (primeiro atualizar index, depois criar pasta), a ordem das categorias se inverteria.

### Nível 3 — Itens dentro da categoria

Dentro de `### Changed`, o item sobre o `index de DevOps` ficou **acima** porque foi a última edição feita — `irus-bank/index` foi atualizado antes.

Dentro de `### Added`, há apenas um item (a criação da pasta), com sub-bullets para os documentos internos. Como tudo aconteceu junto, listar com sub-bullets é mais limpo do que criar três entradas separadas.

---

## Wikilinks com prefixos numéricos — detalhes

Note que todos os wikilinks dos documentos da pasta `docker/` incluem o prefixo numérico no path:

- ✅ `[[wiki/devops/docker/00-comandos-basicos|Comandos básicos]]` — path correto, com prefixo; texto exibido sem prefixo.
- ❌ `[[wiki/devops/docker/comandos-basicos|Comandos básicos]]` — **errado**: o nome real do arquivo é `00-comandos-basicos.md`, sem o `00-` o link quebra.

Já o `index.md` da pasta **não** tem prefixo (regra da skill `wiki-obsidian`), então:

- ✅ `[[wiki/devops/docker/index|Docker]]`
- ❌ `[[wiki/devops/docker/00-index|Docker]]` — **errado**: index nunca tem prefixo.

---

## Operações específicas no MCP do Obsidian

Para inserir essa entrada, a sequência ideal de calls é:

1. `obsidian_get_file_contents("changelog.md")` — ler o estado atual.
2. Construir mentalmente onde a entrada `[11/05/2026]` deve ser inserida (logo abaixo de `[Unreleased]`, antes de `[04/05/2026 — ...]`).
3. Usar `obsidian_patch_content` com:
   - `target_type=heading`
   - `target=[Unreleased]` (heading-âncora estável)
   - `operation=append`
   - `content=` o bloco completo da nova entrada, com linha em branco antes do `##`.

Se `obsidian_patch_content` falhar (bug conhecido com alvos que contêm colchetes), seguir as estratégias descritas em "Uso das ferramentas (MCP Obsidian)" da `SKILL.md` da skill `changelog`: em arquivos pequenos, `delete + append` com confirmação; em arquivos grandes/históricos como o `changelog.md` da raiz do vault, entregar versão atualizada para substituição manual via copy-paste no Obsidian.

---

## Antipadrões evitados

- ❌ Inserir a entrada `[11/05/2026]` no **fim** do arquivo — quebra a cronologia reversa.
- ❌ Ordenar categorias alfabeticamente (`Added` antes de `Changed`) — categorias seguem a cronologia real das operações.
- ❌ Esquecer wikilinks nos itens — todo item deveria linkar o arquivo afetado.
- ❌ Omitir o prefixo numérico no path do wikilink — o link quebra.
- ❌ Adicionar prefixo no `index.md` — index nunca tem prefixo.
- ❌ Criar uma entrada por documento criado — agrupar operações relacionadas numa entrada coesa é melhor.
- ❌ Usar data ISO (`2026-05-11`) — wiki usa `DD/MM/YYYY`.
- ❌ Deletar e recriar `changelog.md` (histórico extenso) só para inserir uma entrada — desproporcional; gerar versão atualizada e entregar para copy-paste manual.
