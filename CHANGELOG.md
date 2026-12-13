# Changelog

Todas as mudanças relevantes deste projeto são registradas aqui.

O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e o projeto usa [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [Unreleased]

## [1.1.0] - 2026-12-13

### Added

- Script `scripts/changelog.mjs` (sem dependências): `detect`, `init`, `add`, `suggest-bump`, `release` e `check`, com 13 testes no CI.

### Changed

- Bloco "Versão atual" documentado como convenção da skill (opcional), não como parte do Keep a Changelog. Arquivos com outro estilo são respeitados.
- `SKILL.md` reescrito: fluxo curto com o script, regras de decisão e detalhes movidos para `references/regras.md` e `references/modo-wiki.md`. Descrição com metade do tamanho.

### Removed

- Referências ao vault pessoal, à skill `wiki-obsidian` e nomes de ferramenta do claude.ai (`view`, `str_replace`): a skill agora funciona em qualquer agente.

## [1.0.0] - 2026-12-13

### Added

- Primeira versão pública.
- Modo software: `CHANGELOG.md` com SemVer 2.0.0 e Keep a Changelog 1.1.0.
- Modo wiki: `changelog.md` com entradas por data (DD/MM/YYYY).
- Procedimento de release, mapeamento categoria → bump e sinalização de breaking changes.
- Templates e exemplos dos dois modos.
- Manifests de plugin e marketplace do Claude Code (`.claude-plugin/`).
- README com instalação no Claude Code, Codex, Antigravity e claude.ai.
- Validação automática da skill no GitHub Actions.

[Unreleased]: https://github.com/claudiosoaresdev/changelog/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/claudiosoaresdev/changelog/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/claudiosoaresdev/changelog/releases/tag/v1.0.0
