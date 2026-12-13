# Modo wiki (documentação)

Para wikis, vaults do Obsidian e pastas de documentação sem versão.

## Formato

- Arquivo `changelog.md` na raiz da wiki.
- Uma entrada por dia: `## [DD/MM/YYYY]`, logo abaixo de `[Unreleased]`.
- Só `Added` (criado), `Changed` (atualizado) e `Removed` (removido).
- Mesma ordem de três níveis do modo software (ver `regras.md`).
- `[Unreleased]` existe por consistência, mas na wiki os itens entram direto na data do dia: `C add` já faz isso.

### Rótulo opcional

Para uma operação grande ou várias distintas no mesmo dia:

```markdown
## [04/05/2026 — Reorganização da pasta Projetos]
```

Use só quando ajuda o leitor. O script cria entradas sem rótulo; acrescente o rótulo à mão se quiser.

## Links para as notas

Cada item cita a nota afetada. Em vaults do Obsidian, use wikilink com o caminho real e um texto legível:

```markdown
- Criada [[docs/devops/docker/index|Docker]] com [[docs/devops/docker/00-comandos-basicos|Comandos básicos]] e [[docs/devops/docker/01-dockerfile|Dockerfile]].
```

- Use o nome real do arquivo no caminho, inclusive prefixos numéricos (`00-`, `01-`) se a wiki usar essa convenção.
- No texto depois do `|`, prefira o nome sem prefixo.
- Fora do Obsidian, use links Markdown normais: `[Dockerfile](docs/devops/docker/01-dockerfile.md)`.

## Com o MCP do Obsidian

Um vault é uma pasta comum: se o agente tem acesso ao disco, rode o script com `--dir <raiz-do-vault>`. Use o MCP do Obsidian só quando o vault não estiver acessível pelo sistema de arquivos.

| Tool | Uso |
| --- | --- |
| `obsidian_get_file_contents` | Ler o `changelog.md` antes de mudar |
| `obsidian_patch_content` | Inserir item no topo de uma categoria (`target_type=heading`, `operation=prepend`) |
| `obsidian_append_content` | Criar o arquivo, se não existir |

**Problema conhecido:** `obsidian_patch_content` costuma falhar quando o caminho do heading passa por um título com colchetes (`## [11/05/2026]`, `## [Unreleased]`). Em ordem de preferência:

1. Tente o patch no heading mais específico (a categoria, `### Added`).
2. Arquivo pequeno (até ~100 linhas): leia, monte a versão nova e regrave, com o ok do usuário para apagar e recriar.
3. Arquivo grande, com histórico: **não apague e recrie pela API**. Gere a versão nova e entregue ao usuário para substituir no Obsidian. Uma falha no meio destruiria o histórico.

## Antipadrões

- Item no fim da lista em vez do topo.
- Categoria em ordem alfabética.
- Item sem link para a nota.
- Data ISO (`YYYY-MM-DD`) na wiki.
- Tentar fazer release ou bump: a wiki não tem versão.
