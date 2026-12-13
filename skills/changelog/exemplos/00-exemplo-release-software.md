# Exemplo: release 1.1.3 → 1.2.0

Projeto Node com `package.json` em `1.1.3`.

## Antes

```markdown
# Changelog

Todas as mudanças notáveis deste projeto são documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/),
e este projeto adere ao [Semantic Versioning](https://semver.org/lang/pt-BR/).

> **Versão atual:** `1.1.3` — última release em `2026-04-22`.

## [Unreleased]

### Fixed

- Corrigido leak de memória no worker de webhooks.

### Added

- Endpoint `GET /api/v2/users/search` com filtros por role, status e tenant.
- Comando `seed:demo` para popular o banco com dados de demonstração.

## [1.1.3] - 2026-04-22

### Fixed

- Condição de corrida no `IdempotencyInterceptor` com requisições simultâneas.

[Unreleased]: https://github.com/acme/api/compare/v1.1.3...HEAD
[1.1.3]: https://github.com/acme/api/releases/tag/v1.1.3
```

## Decisão de bump

```bash
$ node <skill>/scripts/changelog.mjs suggest-bump
minor
```

Há `Added` (MINOR) e `Fixed` (PATCH): vale o maior, MINOR. `1.1.3` → **`1.2.0`**. Confirme com o usuário antes de gravar.

## Release

```bash
$ node <skill>/scripts/changelog.mjs release minor --date 2026-05-11
release 1.2.0 (2026-05-11): CHANGELOG.md e package.json
```

## Depois

```markdown
> **Versão atual:** `1.2.0` — última release em `2026-05-11`.

## [Unreleased]

## [1.2.0] - 2026-05-11

### Fixed

- Corrigido leak de memória no worker de webhooks.

### Added

- Endpoint `GET /api/v2/users/search` com filtros por role, status e tenant.
- Comando `seed:demo` para popular o banco com dados de demonstração.

## [1.1.3] - 2026-04-22

### Fixed

- Condição de corrida no `IdempotencyInterceptor` com requisições simultâneas.

[Unreleased]: https://github.com/acme/api/compare/v1.2.0...HEAD
[1.2.0]: https://github.com/acme/api/compare/v1.1.3...v1.2.0
[1.1.3]: https://github.com/acme/api/releases/tag/v1.1.3
```

`package.json` foi para `"version": "1.2.0"`.

## Git sugerido ao usuário

```bash
git commit -am "chore(release): v1.2.0"
git tag -a v1.2.0 -m "v1.2.0"
git push --follow-tags
```

## O que observar

- `[1.2.0]` ficou logo abaixo de um `[Unreleased]` novo e vazio.
- `Fixed` aparece acima de `Added` porque foi a mudança mais recente do ciclo.
- Cabeçalho, links de comparação e manifest ficaram na mesma versão.
