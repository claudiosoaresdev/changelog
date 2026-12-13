# Changelog Skill

[![Release](https://img.shields.io/github/v/release/claudiosoaresdev/changelog)](https://github.com/claudiosoaresdev/changelog/releases)
[![Validate](https://github.com/claudiosoaresdev/changelog/actions/workflows/validate.yml/badge.svg)](https://github.com/claudiosoaresdev/changelog/actions/workflows/validate.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Skill para agentes de IA que cria e mantém **changelogs** no padrão [Keep a Changelog 1.1.0](https://keepachangelog.com/pt-BR/1.1.0/), tanto em projetos de software (com [SemVer 2.0.0](https://semver.org/lang/pt-BR/)) quanto em wikis e documentação (com entradas por data).

## Para que serve

Agentes de IA mudam muita coisa em pouco tempo, e o changelog é o primeiro a ficar para trás. Esta skill faz o agente registrar cada mudança no lugar certo, na categoria certa e com a versão certa, e conduz o release de ponta a ponta.

## Dois modos, detectados sozinhos

| | Modo software | Modo wiki |
| --- | --- | --- |
| Quando | O projeto tem manifest (`package.json`, `pyproject.toml`, `Cargo.toml`, `pom.xml`, `*.csproj`, `go.mod` etc.) ou um `CHANGELOG.md` na raiz | Vault do Obsidian com `changelog.md` na raiz, ou pedido explícito de "wiki" ou "documentação" |
| Arquivo | `CHANGELOG.md` na raiz | `changelog.md` |
| Versão | SemVer (`## [1.4.0] - 2026-12-13`) | Data (`## [13/12/2026]`) |
| Data | ISO `YYYY-MM-DD` | `DD/MM/YYYY` |

Na dúvida, a skill pergunta em vez de adivinhar o modo. Se o changelog do projeto já segue outro estilo, ela respeita o estilo existente.

## O que a skill faz

O trabalho mecânico fica com um script Node sem dependências (`scripts/changelog.mjs`), testado no CI: o agente decide a categoria e o texto, e o script grava na posição certa, faz o release e valida o arquivo.

- **Registra mudanças** na seção `[Unreleased]`, nas categorias do Keep a Changelog: `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`.
- **Mantém a ordem** cronológica reversa (versões, categorias e itens).
- **Faz o release:** escolhe o bump (major, minor ou patch) pelas categorias, promove o `[Unreleased]`, atualiza a versão no manifest e os links de comparação no fim do arquivo.
- **Sinaliza breaking changes** com uma seção própria.
- **Mantém a versão igual** no changelog, no `package.json` e no cabeçalho, e avisa quando outro manifest precisa ser atualizado à mão.
- **Valida** o arquivo (`check`): `[Unreleased]` no topo, datas, ordem das versões, categorias, itens vazios e versão do manifest.
- **No modo wiki,** linka as notas citadas (wikilinks no Obsidian, links Markdown fora dele).

### O script

| Comando | O que faz |
| --- | --- |
| `detect` | Descobre o modo, o arquivo, o manifest e as versões |
| `init` | Cria o changelog a partir do template |
| `add <Categoria> "<texto>"` | Põe o item no topo da categoria certa |
| `suggest-bump` | Diz se o release é major, minor ou patch |
| `release [bump]` | Promove o `[Unreleased]`, atualiza cabeçalho, links e `package.json` |
| `check` | Valida o arquivo e sai com erro se algo estiver fora do padrão |

## Comandos

| Comando | O que faz |
| --- | --- |
| `/changelog` | Lê o estado atual e resume o `[Unreleased]` |
| `/changelog <descrição>` | Registra a mudança na categoria certa |
| `/changelog release [major\|minor\|patch]` | Fecha uma versão (o bump é sugerido se você não informar) |
| `/changelog init` | Cria o changelog com o cabeçalho padrão |

Ou peça em linguagem natural: "registra no changelog que corrigi o login", "faz o release da 2.0", "atualiza o changelog da wiki".

## O que instala

Nada. A skill só escreve no arquivo de changelog e, no release, na versão do manifest do projeto.

## Requisitos

- Um agente com acesso aos arquivos do projeto (Claude Code, Codex, Antigravity ou outro).
- Node.js 18+ para o script. Sem Node, o agente segue as mesmas regras à mão.
- Opcional: MCP do Obsidian, para o modo wiki em vaults do Obsidian.

## Instalação

A skill fica em [`skills/changelog/`](skills/changelog). Escolha o jeito que combina com o seu agente.

### Claude Code: como plugin (recomendado)

Dentro do Claude Code:

```text
/plugin marketplace add claudiosoaresdev/changelog
/plugin install changelog@changelog
```

Para atualizar depois: `/plugin marketplace update changelog`.

### Qualquer agente: com o CLI `skills`

O [CLI `skills`](https://github.com/vercel-labs/skills) copia a skill para a pasta certa de cada agente:

```bash
npx skills add claudiosoaresdev/changelog                    # pergunta em quais agentes instalar
npx skills add claudiosoaresdev/changelog -g -a claude-code  # global, só no Claude Code
npx skills add claudiosoaresdev/changelog -g -a codex        # global, só no Codex
npx skills add claudiosoaresdev/changelog -g -a antigravity  # global, só no Antigravity
```

### Manual (clone e copie a pasta)

```bash
git clone https://github.com/claudiosoaresdev/changelog.git
```

Depois copie (ou crie um link simbólico de) `skills/changelog` para a pasta de skills do agente:

| Agente | Global (todos os projetos) | Só no projeto |
| --- | --- | --- |
| Claude Code | `~/.claude/skills/changelog/` | `.claude/skills/changelog/` |
| Codex | `~/.codex/skills/changelog/` | `.agents/skills/changelog/` |
| Antigravity | `~/.gemini/config/skills/changelog/` | `.agents/skills/changelog/` |

Exemplo para o Claude Code, com link simbólico (um `git pull` no clone atualiza a skill):

```bash
ln -s "$(pwd)/changelog/skills/changelog" ~/.claude/skills/changelog
```

As pastas do Codex e do Antigravity mudaram entre versões. Se a skill não aparecer, confira a documentação do [Codex](https://developers.openai.com/codex/skills) e do [Antigravity](https://antigravity.google/docs/skills).

### claude.ai (web e app)

Compacte a pasta `skills/changelog` em `.zip` e envie em **Configurações → Capabilities → Skills**. Scripts que rodam no seu terminal só funcionam em agentes com acesso ao seu computador (Claude Code, Codex, Antigravity).

Depois de instalar, abra uma sessão nova para o agente carregar a skill.

## Estrutura

```
skills/changelog/
├── SKILL.md                                   # fluxo e regras de decisão
├── scripts/changelog.mjs                      # detect, init, add, suggest-bump, release, check
├── references/
│   ├── regras.md                              # categorias, ordem, SemVer e antipadrões
│   └── modo-wiki.md                           # wiki, links entre notas e MCP do Obsidian
├── templates/
│   ├── 00-template-changelog-software.md
│   └── 01-template-changelog-wiki.md
└── exemplos/
    ├── 00-exemplo-release-software.md
    └── 01-exemplo-entrada-wiki.md
```

## Referências

- [Keep a Changelog 1.1.0](https://keepachangelog.com/pt-BR/1.1.0/)
- [Versionamento Semântico 2.0.0](https://semver.org/lang/pt-BR/)
- [Conventional Commits](https://www.conventionalcommits.org/pt-br/)

## Contribuindo

Veja [CONTRIBUTING.md](CONTRIBUTING.md). Mudanças ficam registradas no [CHANGELOG.md](CHANGELOG.md) (sim, mantido com esta skill).

## Licença

[MIT](LICENSE) © Claudio Soares
