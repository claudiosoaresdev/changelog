# Regras do changelog

## Categorias

| Categoria | Quando usar | Modos |
| --- | --- | --- |
| `⚠️ Breaking Changes` | Quebra de compatibilidade: endpoint removido, contrato ou payload alterado, versão mínima de runtime subiu. Sempre a primeira categoria da entrada | software |
| `Added` | Funcionalidade, documento, endpoint ou recurso novo | ambos |
| `Changed` | Mudança em algo que já existia, sem quebrar | ambos |
| `Deprecated` | Marcado para remoção futura | software |
| `Removed` | Retirado | ambos |
| `Fixed` | Correção de bug | software |
| `Security` | Correção de vulnerabilidade | software |

## Ordem: do presente para o passado

Vale em três níveis:

1. **Entradas:** `[Unreleased]` sempre no topo; abaixo, da versão (ou data) mais recente para a mais antiga.
2. **Categorias dentro de uma entrada:** a que recebeu mudança mais recente fica acima. `⚠️ Breaking Changes` é a exceção: sempre no topo.
3. **Itens dentro de uma categoria:** o mais recente no topo.

Se o arquivo do projeto já usa outra ordem (por exemplo, a ordem canônica `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`), siga o arquivo.

## `[Unreleased]`

- Sempre existe e sempre é a primeira entrada.
- Acumula o que ainda não foi lançado.
- Nunca é apagada: no release, ela vira a versão nova e uma `[Unreleased]` vazia é criada acima.
- Sem itens vazios (`-`): categoria sem item não aparece.

## SemVer 2.0.0

| Parte | Quando sobe | Zera |
| --- | --- | --- |
| MAJOR (`X.0.0`) | Mudança incompatível | MINOR e PATCH |
| MINOR (`x.Y.0`) | Funcionalidade nova compatível | PATCH |
| PATCH (`x.y.Z`) | Correção compatível | — |

- Pré-release: `1.0.0-alpha`, `1.0.0-beta.2`, `1.0.0-rc.1`.
- Build metadata: `1.0.0+20260428.abcdef0` (não conta para precedência).
- **Zero-major (`0.y.z`):** API instável. A quebra sobe o MINOR (`0.4.0` → `0.5.0`); `1.0.0` é o sinal de API estável.

### Categoria → bump

| Categorias presentes no `[Unreleased]` | Bump |
| --- | --- |
| `⚠️ Breaking Changes` ou `Removed` (de API pública) | MAJOR (MINOR em `0.x`) |
| `Added`, `Changed` ou `Deprecated` | MINOR |
| Só `Fixed` e/ou `Security` | PATCH |

Vale a maior. Exemplo: três `Fixed` e um `Added` → MINOR. `Security` que muda a API sobe junto com a mudança de API. `Removed` de algo interno, que nenhum usuário enxerga, pode ser MINOR: decida com o usuário.

## Breaking changes

Toda release MAJOR (ou `0.MINOR` com quebra) tem `### ⚠️ Breaking Changes` no topo da entrada, com cada quebra, como migrar (uma a três linhas) e link para guia, se houver.

```markdown
## [2.0.0] - 2026-04-10

### ⚠️ Breaking Changes

- Endpoint `/api/v1/users` removido. Use `/api/v2/users` (mesmo schema).
- Parâmetro `user_id` renomeado para `userId` em toda a API REST.

### Removed

- Suporte ao Node.js 18 (mínimo agora 20).
```

## Onde a versão aparece

1. **Manifest** (`package.json`, `pyproject.toml`, `Cargo.toml`…): a fonte de verdade técnica.
2. **`CHANGELOG.md`:** a primeira entrada abaixo de `[Unreleased]` e, se o projeto usa, o bloco `> **Versão atual:**` do cabeçalho.
3. **Tag git** `vX.Y.Z` no commit do release.

O bloco "Versão atual" não faz parte do Keep a Changelog: é uma conveniência desta skill para mostrar a versão sem rolar a página. O template inclui; em arquivos que não têm, não acrescente sem o usuário pedir.

## Links de comparação (opcional)

```markdown
[Unreleased]: https://github.com/usuario/repo/compare/v1.2.0...HEAD
[1.2.0]: https://github.com/usuario/repo/compare/v1.1.3...v1.2.0
[1.1.3]: https://github.com/usuario/repo/releases/tag/v1.1.3
```

O script atualiza esses links no release quando eles já existem.

## Antipadrões

- **Versão fantasma:** manifest em `1.0.0` e changelog ainda com tudo em `[Unreleased]`.
- **Manifest no futuro:** manifest em `1.5.0` enquanto a última release é `1.4.2`, sem sufixo de pré-release.
- **Bump silencioso:** MAJOR sem listar as quebras.
- **Pular versões:** de `1.2.0` para `1.2.5` sem os patches no meio.
- **Reescrever versão publicada:** depois da tag, a entrada é imutável.
- **Changelog como log de commits:** "refactor", "wip", "ajustes" não informam nada a quem usa o projeto.
