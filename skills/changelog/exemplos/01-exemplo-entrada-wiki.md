# Exemplo: um dia de trabalho na wiki

Vault do Obsidian em que as notas usam prefixo numérico (`00-`, `01-`…).

## O que foi feito em 11/05/2026

1. Criada a pasta `docs/devops/docker/` com um índice e três notas.
2. Atualizado o índice de DevOps para listar a pasta nova.

## Comandos

```bash
C() { node "<skill>/scripts/changelog.mjs" "$@" --dir ~/meu-vault --date 2026-05-11; }
C add Added "Criada [[docs/devops/docker/index|Docker]] com [[docs/devops/docker/00-comandos-basicos|Comandos básicos]], [[docs/devops/docker/01-dockerfile|Dockerfile]] e [[docs/devops/docker/02-docker-compose|docker-compose]]."
C add Changed "Atualizado [[docs/devops/index|índice de DevOps]] com a pasta \`docker/\`."
C check
```

## Resultado

```markdown
## [Unreleased]

## [11/05/2026]

### Changed

- Atualizado [[docs/devops/index|índice de DevOps]] com a pasta `docker/`.

### Added

- Criada [[docs/devops/docker/index|Docker]] com [[docs/devops/docker/00-comandos-basicos|Comandos básicos]], [[docs/devops/docker/01-dockerfile|Dockerfile]] e [[docs/devops/docker/02-docker-compose|docker-compose]].

## [04/05/2026 — Reorganização da pasta Projetos]

### Changed

- ...
```

## O que observar

- A data nova ficou logo abaixo de `[Unreleased]` e acima da anterior.
- `Changed` está acima de `Added` porque foi a última coisa feita no dia.
- Os links usam o caminho real (com prefixo) e um texto legível depois do `|`.
- Nenhuma versão: a wiki é datada, não versionada.
