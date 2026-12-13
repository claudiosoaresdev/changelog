# Exemplo — Promoção de `[Unreleased]` para `[1.2.0] - 2026-05-11`

Este exemplo mostra o estado **antes** e **depois** de promover uma release num projeto de software.

---

## Antes (estado em desenvolvimento)

```markdown
# Changelog

Todas as mudanças notáveis deste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/),
e este projeto adere ao [Semantic Versioning](https://semver.org/lang/pt-BR/).

> **Versão atual:** `1.1.3` — última release em `2026-04-22`.
> **Próxima versão prevista:** acumulando em `[Unreleased]`.

## [Unreleased]

### Added
- Endpoint `GET /api/v2/users/search` com filtros por role, status e tenant.
- CLI `script:seed-demo` para popular o banco com dados de demonstração.

### Changed
- `AuthService.signIn` agora retorna `refreshToken` junto do `accessToken`.

### Fixed
- Corrigido leak de memória no worker de processamento de webhooks.

## [1.1.3] - 2026-04-22

### Fixed
- Race condition no `IdempotencyInterceptor` ao processar requests simultâneos.
```

`package.json`:
```json
{ "name": "my-api", "version": "1.1.3" }
```

---

## Decisão de bump

Examinando `[Unreleased]`:

- 2 `Added` → bump mínimo **MINOR**
- 1 `Changed` (sem quebra) → bump mínimo **MINOR**
- 1 `Fixed` → bump mínimo **PATCH**

**Maior dos bumps:** MINOR. Versão atual `1.1.3` → próxima **`1.2.0`**.

---

## Depois (após `/changelog release minor`)

```markdown
# Changelog

Todas as mudanças notáveis deste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/),
e este projeto adere ao [Semantic Versioning](https://semver.org/lang/pt-BR/).

> **Versão atual:** `1.2.0` — última release em `2026-05-11`.
> **Próxima versão prevista:** acumulando em `[Unreleased]`.

## [Unreleased]

### Added
-

### Changed
-

### Fixed
-

## [1.2.0] - 2026-05-11

### Added
- Endpoint `GET /api/v2/users/search` com filtros por role, status e tenant.
- CLI `script:seed-demo` para popular o banco com dados de demonstração.

### Changed
- `AuthService.signIn` agora retorna `refreshToken` junto do `accessToken`.

### Fixed
- Corrigido leak de memória no worker de processamento de webhooks.

## [1.1.3] - 2026-04-22

### Fixed
- Race condition no `IdempotencyInterceptor` ao processar requests simultâneos.
```

`package.json`:
```json
{ "name": "my-api", "version": "1.2.0" }
```

---

## Comandos sugeridos ao usuário após a edição

```bash
git add CHANGELOG.md package.json
git commit -m "chore(release): v1.2.0"
git tag -a v1.2.0 -m "Release 1.2.0"
git push --follow-tags
```

---

## Observações

- A entrada `[1.2.0] - 2026-05-11` ficou **imediatamente abaixo** de `[Unreleased]` e **acima** de `[1.1.3]` — cronologia reversa por entrada.
- Dentro de `[1.2.0]`, as categorias ficaram na ordem **Added → Changed → Fixed**. Essa ordem reflete a cronologia real em que as mudanças entraram durante o ciclo (e não ordem alfabética).
- O bloco `> **Versão atual:** ...` foi atualizado para refletir `1.2.0` e a data nova.
- O manifest (`package.json`) foi atualizado para `1.2.0` antes da promoção.
