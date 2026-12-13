---
titulo: "Exemplos da skill changelog"
tags: [claude-code, skill, changelog, exemplos, index]
---

# Exemplos da skill changelog

Casos reais (ou semi-reais) que aplicam todas as regras da `SKILL.md` em conjunto: ordem cronológica reversa nos três níveis, escolha correta de bump SemVer, sinalização de breaking changes, wikilinks com prefixos numéricos no modo wiki. Servem como gabarito quando há dúvida sobre formato de entrada ou procedimento de release.

## Documentos

- [[00-exemplo-release-software|exemplo-release-software]] — Promoção de `[Unreleased]` para `[1.2.0] - 2026-05-11` num projeto NestJS: estado antes/depois do `CHANGELOG.md` e `package.json`, decisão de bump (MINOR pelos `Added` na seção `[Unreleased]`), bloco "Versão atual" atualizado e comandos git sugeridos (commit, tag, push). Modo **software**, data ISO `YYYY-MM-DD`.
- [[01-exemplo-entrada-wiki|exemplo-entrada-wiki]] — Inserção de uma entrada `[11/05/2026]` no `changelog.md` do vault: três níveis de ordenação aplicados (data nova logo abaixo de `[Unreleased]`, categorias `Changed`/`Added` por cronologia real, itens dentro de cada categoria no topo), wikilinks preservando prefixos numéricos (`00-comandos-basicos`, `01-dockerfile`) e antipadrões evitados. Modo **wiki**, data `DD/MM/YYYY`.

## Como usar

Antes de gravar uma entrada nova ou promover uma release, abra o exemplo do modo correspondente como gabarito de formato. Use o exemplo de software para `CHANGELOG.md` em repositórios de código e o exemplo de wiki para o `changelog.md` da raiz do vault.

## Assuntos relacionados

- [[../SKILL|SKILL]] — Regras completas da skill changelog.
- [[../templates/index|templates/]] — Templates iniciais para criar um changelog do zero.
