---
titulo: "Templates da skill changelog"
tags: [claude-code, skill, changelog, templates, index]
---

# Templates da skill changelog

Arquivos iniciais para criar do zero o changelog de um projeto novo. A `SKILL.md` consulta estes templates ao executar `/changelog init` ou quando o changelog ainda não existe e precisa ser criado.

## Documentos

- [[00-template-changelog-software|template-changelog-software]] — `CHANGELOG.md` inicial para projetos de software: cabeçalho Keep a Changelog + Semantic Versioning, bloco "Versão atual" obrigatório, `[Unreleased]` com categorias Added/Changed/Fixed, entrada inicial `[0.0.1]`, e bloco comentado com links de comparação git.
- [[01-template-changelog-wiki|template-changelog-wiki]] — `changelog.md` inicial para o vault Obsidian: cabeçalho adaptado (versionamento por data, não SemVer), categorias Added/Changed/Removed, explicação da ordem cronológica reversa em três níveis.

## Como usar

A escolha do template é automática a partir da detecção de modo:

- Modo **software** detectado (presença de `package.json`, `pyproject.toml`, etc., ou `CHANGELOG.md` maiúsculo já existente) → usar `00-template-changelog-software`.
- Modo **wiki** detectado (estamos na raiz do vault Obsidian, alvo é `changelog.md` minúsculo) → usar `01-template-changelog-wiki`.

Em caso de ambiguidade, a `SKILL.md` instrui a perguntar ao usuário antes de aplicar qualquer template.

## Assuntos relacionados

- [[../SKILL|SKILL]] — Regras completas da skill changelog.
- [[../exemplos/index|exemplos/]] — Como esses templates evoluem na prática (promoção de release, entrada bem formada).
