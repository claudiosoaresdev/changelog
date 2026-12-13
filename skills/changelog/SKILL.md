---
name: changelog
description: Cria e mantém changelogs no padrão Keep a Changelog - CHANGELOG.md com SemVer em projetos de software, ou changelog.md com entradas por data em wikis e documentação. Registra mudanças na categoria certa, sugere o bump, faz o release (versão, manifest, links) e valida o arquivo com um script. Use quando o usuário falar em changelog, "registrar mudança", "release", "bump de versão", "promover Unreleased", pedir para documentar o que foi feito depois de uma alteração, ou rodar /changelog.
license: MIT
metadata:
  author: claudiosoaresdev
  version: "1.1.0"
---

# changelog

Mantém o changelog de qualquer projeto no padrão [Keep a Changelog 1.1.0](https://keepachangelog.com/pt-BR/1.1.0/). Dois modos:

| | Software | Wiki / documentação |
| --- | --- | --- |
| Arquivo | `CHANGELOG.md` na raiz | `changelog.md` na raiz |
| Entradas | `## [X.Y.Z] - YYYY-MM-DD` ([SemVer 2.0.0](https://semver.org/lang/pt-BR/)) | `## [DD/MM/YYYY]` (sem versão) |
| Categorias | `⚠️ Breaking Changes`, `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security` | `Added`, `Changed`, `Removed` |
| Release | Sim | Não existe |

`<skill>` abaixo é a pasta desta skill (onde está este `SKILL.md`).

## O script faz o trabalho mecânico

Use `scripts/changelog.mjs` (Node, sem dependências) para toda escrita estrutural. Ele não erra a ordem, não deixa item vazio e mantém versão, cabeçalho e links coerentes. Edite o arquivo à mão só para o que o script não cobre (reescrever o texto de um item, por exemplo).

```bash
C() { node "<skill>/scripts/changelog.mjs" "$@"; }
C detect                          # modo, arquivo, manifest e versões (JSON)
C init [--mode software|wiki] [--version 0.1.0]
C add <Categoria> "<texto>"       # topo da categoria; software → [Unreleased], wiki → data de hoje
C suggest-bump                    # major | minor | patch
C release [major|minor|patch|X.Y.Z]
C check                           # valida; sai com 1 se houver problema
```

Opções: `--dir <pasta>` (padrão: a atual), `--mode`, `--date YYYY-MM-DD` (para datas que não são hoje), `--no-manifest` (não mexe no `package.json`).

Sem Node no ambiente, siga as mesmas regras à mão (ver `references/regras.md`) e confira o resultado com cuidado redobrado.

## Fluxo

### 1. Detectar o modo

Rode `C detect`. Manifest (`package.json`, `pyproject.toml`, `Cargo.toml`, `pom.xml`, `build.gradle`, `go.mod`, `*.csproj`…) ou `CHANGELOG.md` → software. `changelog.md` ou vault do Obsidian (pasta `.obsidian`) → wiki. Se `mode` vier `null`, **pergunte**: "É software com versão (SemVer) ou documentação sem versão?" Nunca adivinhe.

### 2. Registrar mudanças

1. Sem changelog: `C init` (pergunte a versão inicial se não houver manifest).
2. Para cada mudança, escolha a categoria (tabela em `references/regras.md`) e rode `C add <Categoria> "<texto>"`.
3. Escreva o item para quem lê o changelog, não para quem fez o commit: o que mudou e o impacto, em uma linha. Cite caminhos em `code`, PRs como `(#123)`. Na wiki, linke a nota afetada (ver `references/modo-wiki.md`).
4. Mais de 10 itens de uma vez, ou alguma quebra de compatibilidade: confirme com o usuário antes.
5. `C check` e resuma o que foi escrito e onde.

### 3. Fazer um release (só software)

1. `C suggest-bump` e explique o motivo (a maior categoria presente manda; ver `references/regras.md`).
2. **Confirme a versão com o usuário** antes de gravar.
3. `C release <bump ou versão>`. O script:
   - renomeia `[Unreleased]` para `[X.Y.Z] - YYYY-MM-DD` e cria um `[Unreleased]` vazio no topo;
   - atualiza o bloco `> **Versão atual:**` do cabeçalho, se existir;
   - atualiza os links de comparação no fim do arquivo, se existirem;
   - atualiza a versão do `package.json`. Outros manifests: ele avisa, e você atualiza à mão.
4. Breaking changes: confira se `### ⚠️ Breaking Changes` lista cada quebra com o caminho de migração.
5. `C check`.
6. Sugira o git ao usuário (não rode sem pedido):

   ```bash
   git commit -am "chore(release): vX.Y.Z"
   git tag -a vX.Y.Z -m "vX.Y.Z"
   git push --follow-tags
   ```

### 4. Consultar

"Qual a versão atual?", "o que tem para lançar?": `C detect` e leia o `[Unreleased]`. Não altere nada.

## Comando `/changelog`

| Uso | Ação |
| --- | --- |
| `/changelog` | Detecta o modo, resume a versão atual e o `[Unreleased]`, pergunta o que fazer |
| `/changelog <descrição>` | Classifica e registra a mudança |
| `/changelog release [bump]` | Fluxo de release |
| `/changelog init` | Cria o changelog do zero |

## Regras que o script não decide por você

- **Categoria certa.** `Changed` não é saco de gatos: correção é `Fixed`, remoção é `Removed`, vulnerabilidade é `Security`.
- **Versão já publicada é imutável.** Correção vira versão nova; nunca edite a entrada de uma tag existente.
- **Datas absolutas.** Nada de "ontem": o script grava a data de hoje ou a de `--date`.
- **O manifest não anda sozinho.** Fora de um release, o manifest fica na última versão publicada (ou com sufixo de pré-release, como `1.5.0-dev.0`, em projetos com publicação automática).
- **Arquivo existente com outro estilo** (outro idioma, categorias em ordem canônica, sem o bloco "Versão atual"): siga o estilo do arquivo. Não reformate o histórico sem o usuário pedir.

## Arquivos desta skill

| Arquivo | Conteúdo |
| --- | --- |
| `scripts/changelog.mjs` | `detect`, `init`, `add`, `suggest-bump`, `release`, `check` |
| `references/regras.md` | Categorias, ordem, bump SemVer, zero-major, breaking changes e antipadrões |
| `references/modo-wiki.md` | Convenções do modo wiki, links entre notas e uso com o MCP do Obsidian |
| `templates/00-template-changelog-software.md` | `CHANGELOG.md` inicial |
| `templates/01-template-changelog-wiki.md` | `changelog.md` inicial da wiki |
| `exemplos/00-exemplo-release-software.md` | Antes e depois de um release 1.1.3 → 1.2.0 |
| `exemplos/01-exemplo-entrada-wiki.md` | Entrada de um dia de trabalho na wiki |
