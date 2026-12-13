import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const SCRIPT = new URL("../skills/changelog/scripts/changelog.mjs", import.meta.url).pathname;

function project(files = {}) {
  const dir = mkdtempSync(join(tmpdir(), "changelog-"));
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(join(dir, name, ".."), { recursive: true });
    writeFileSync(join(dir, name), content);
  }
  return dir;
}
const run = (dir, ...args) => execFileSync("node", [SCRIPT, ...args, "--dir", dir], { encoding: "utf8" });
const runRaw = (dir, ...args) => spawnSync("node", [SCRIPT, ...args, "--dir", dir], { encoding: "utf8" });
const file = (dir, name) => readFileSync(join(dir, name), "utf8");

test("detect: package.json vira modo software", () => {
  const dir = project({ "package.json": '{"name":"x","version":"1.2.3"}' });
  const d = JSON.parse(run(dir, "detect"));
  assert.equal(d.mode, "software");
  assert.equal(d.file, "CHANGELOG.md");
  assert.equal(d.manifestVersion, "1.2.3");
});

test("detect: pasta sem sinais não escolhe modo", () => {
  const dir = project({ "notas.md": "# oi" });
  assert.equal(JSON.parse(run(dir, "detect")).mode, null);
  assert.equal(runRaw(dir, "init").status, 2);
});

test("init usa a versão do package.json e não sobrescreve", () => {
  const dir = project({ "package.json": '{"name":"x","version":"0.3.0"}' });
  run(dir, "init", "--date", "2026-01-02");
  const text = file(dir, "CHANGELOG.md");
  assert.match(text, /## \[Unreleased\]/);
  assert.match(text, /## \[0\.3\.0\] - 2026-01-02/);
  assert.match(text, /Versão atual:\*\* `0\.3\.0`/);
  assert.equal(runRaw(dir, "init").status, 2);
  run(dir, "check");
});

test("add: item novo no topo da categoria e categoria nova acima das antigas", () => {
  const dir = project({ "package.json": '{"name":"x","version":"1.0.0"}' });
  run(dir, "init", "--date", "2026-01-01");
  run(dir, "add", "Fixed", "corrige", "login");
  run(dir, "add", "Fixed", "corrige logout");
  run(dir, "add", "added", "nova tela");
  const u = file(dir, "CHANGELOG.md").split("## [1.0.0]")[0].split("## [Unreleased]")[1];
  assert.ok(u.indexOf("### Added") < u.indexOf("### Fixed"), "Added (mais recente) acima de Fixed");
  assert.ok(u.indexOf("corrige logout") < u.indexOf("corrige login"), "item mais novo no topo");
  run(dir, "check");
});

test("add: Breaking Changes fica sempre no topo", () => {
  const dir = project({ "package.json": '{"name":"x","version":"1.0.0"}' });
  run(dir, "init");
  run(dir, "add", "Breaking Changes", "remove /v1");
  run(dir, "add", "Added", "cria /v2");
  const u = file(dir, "CHANGELOG.md").split("## [Unreleased]")[1];
  assert.ok(u.indexOf("⚠️ Breaking Changes") < u.indexOf("### Added"));
});

test("add: categoria inválida falha sem alterar o arquivo", () => {
  const dir = project({ "package.json": '{"name":"x","version":"1.0.0"}' });
  run(dir, "init");
  const before = file(dir, "CHANGELOG.md");
  assert.equal(runRaw(dir, "add", "Melhorias", "x").status, 2);
  assert.equal(file(dir, "CHANGELOG.md"), before);
});

test("suggest-bump segue o mapeamento de categorias", () => {
  const dir = project({ "package.json": '{"name":"x","version":"1.4.2"}' });
  run(dir, "init");
  assert.equal(runRaw(dir, "suggest-bump").status, 3, "Unreleased vazio");
  run(dir, "add", "Fixed", "a");
  assert.equal(run(dir, "suggest-bump").trim(), "patch");
  run(dir, "add", "Added", "b");
  assert.equal(run(dir, "suggest-bump").trim(), "minor");
  run(dir, "add", "Removed", "c");
  assert.equal(run(dir, "suggest-bump").trim(), "major");
});

test("suggest-bump em 0.x trata quebra como minor", () => {
  const dir = project({ "package.json": '{"name":"x","version":"0.4.0"}' });
  run(dir, "init");
  run(dir, "add", "Breaking Changes", "muda api");
  assert.equal(run(dir, "suggest-bump").trim(), "minor");
});

test("release: promove Unreleased, atualiza cabeçalho, links e package.json", () => {
  const dir = project({ "package.json": '{\n  "name": "x",\n  "version": "1.1.3"\n}\n' });
  run(dir, "init", "--date", "2026-04-22");
  writeFileSync(
    join(dir, "CHANGELOG.md"),
    file(dir, "CHANGELOG.md") +
      "\n[Unreleased]: https://github.com/u/p/compare/v1.1.3...HEAD\n[1.1.3]: https://github.com/u/p/releases/tag/v1.1.3\n",
  );
  run(dir, "add", "Added", "busca de usuários");
  run(dir, "add", "Fixed", "leak no worker");
  run(dir, "release", "--date", "2026-05-11");
  const text = file(dir, "CHANGELOG.md");
  assert.match(text, /## \[Unreleased\]\n\n## \[1\.2\.0\] - 2026-05-11/);
  assert.match(text, /Versão atual:\*\* `1\.2\.0` — última release em `2026-05-11`/);
  assert.match(text, /\[Unreleased\]: https:\/\/github\.com\/u\/p\/compare\/v1\.2\.0\.\.\.HEAD/);
  assert.match(text, /\[1\.2\.0\]: https:\/\/github\.com\/u\/p\/compare\/v1\.1\.3\.\.\.v1\.2\.0/);
  assert.match(text, /\[1\.1\.3\]: https:\/\/github\.com\/u\/p\/releases\/tag\/v1\.1\.3/);
  assert.equal(JSON.parse(file(dir, "package.json")).version, "1.2.0");
  run(dir, "check");
});

test("release: recusa Unreleased vazio e versão menor", () => {
  const dir = project({ "package.json": '{"name":"x","version":"2.0.0"}' });
  run(dir, "init");
  assert.equal(runRaw(dir, "release", "patch").status, 3);
  run(dir, "add", "Fixed", "x");
  assert.equal(runRaw(dir, "release", "1.9.0").status, 2);
  run(dir, "release", "patch");
  assert.equal(JSON.parse(file(dir, "package.json")).version, "2.0.1");
});

test("release em projeto sem package.json avisa para editar o manifest à mão", () => {
  const dir = project({ "Cargo.toml": '[package]\nname = "x"\nversion = "0.1.0"\n' });
  run(dir, "init", "--version", "0.1.0");
  run(dir, "add", "Added", "y");
  const out = run(dir, "release");
  assert.match(out, /Cargo\.toml à mão/);
  assert.match(file(dir, "CHANGELOG.md"), /## \[0\.2\.0\]/);
});

test("wiki: entrada do dia abaixo de Unreleased, só categorias da wiki", () => {
  const dir = project({ ".obsidian/app.json": "{}" });
  run(dir, "init");
  run(dir, "add", "Added", "[[docs/00-intro|Intro]] criada", "--date", "2026-05-10");
  run(dir, "add", "Changed", "[[docs/01-setup|Setup]] revisado", "--date", "2026-05-11");
  run(dir, "add", "Added", "[[docs/02-faq|FAQ]] criada", "--date", "2026-05-11");
  const text = file(dir, "changelog.md");
  assert.ok(text.indexOf("## [11/05/2026]") < text.indexOf("## [10/05/2026]"));
  const today = text.split("## [11/05/2026]")[1].split("## [10/05/2026]")[0];
  assert.ok(today.indexOf("### Added") < today.indexOf("### Changed"), "categoria mais recente no topo");
  assert.equal(runRaw(dir, "add", "Fixed", "x").status, 2, "Fixed não existe na wiki");
  assert.equal(runRaw(dir, "release", "patch").status, 2, "wiki não tem release");
  run(dir, "check");
});

test("check aponta os problemas comuns", () => {
  const dir = project({ "package.json": '{"name":"x","version":"1.0.0"}' });
  writeFileSync(
    join(dir, "CHANGELOG.md"),
    "# Changelog\n\n## [0.9.0] - 2026-01-01\n\n### Added\n\n-\n\n## [1.0.0] - 01/02/2026\n\n### Melhorias\n\n- x\n",
  );
  const r = runRaw(dir, "check");
  assert.equal(r.status, 1);
  for (const msg of ["[Unreleased] precisa ser a primeira", "itens vazios", "sem data ISO", "ordem errada", "package.json está em 1.0.0", "categoria desconhecida"]) {
    assert.ok(r.stderr.includes(msg), `esperava "${msg}" em:\n${r.stderr}`);
  }
});
