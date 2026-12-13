#!/usr/bin/env node
// Mantém changelogs no padrão Keep a Changelog, sem dependências.
//
// Uso: node changelog.mjs <comando> [opções]
//   detect                         modo, arquivo, manifest e versões (JSON)
//   init [--mode software|wiki] [--version X.Y.Z]
//   add <Categoria> <texto...>     item no topo da categoria (Unreleased ou data de hoje na wiki)
//   suggest-bump                   major | minor | patch, a partir do [Unreleased]
//   release <major|minor|patch|X.Y.Z> [--date YYYY-MM-DD] [--no-manifest]
//   check                          valida o arquivo (sai com 1 se houver problema)
// Opções comuns: --dir <pasta> (padrão: atual), --file <arquivo>, --mode, --date
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SOFTWARE_CATEGORIES = ["Breaking Changes", "Added", "Changed", "Deprecated", "Removed", "Fixed", "Security"];
const WIKI_CATEGORIES = ["Added", "Changed", "Removed"];
const MANIFESTS = ["package.json", "pyproject.toml", "Cargo.toml", "pom.xml", "build.gradle", "build.gradle.kts", "go.mod", "composer.json", "pubspec.yaml", "mix.exs"];
const SEMVER = /^(\d+)\.(\d+)\.(\d+)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

// ------------------------------------------------------------------ argumentos
const argv = process.argv.slice(2);
const command = argv[0];
const opts = {};
const positional = [];
for (let i = 1; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--no-manifest") opts.noManifest = true;
  else if (a.startsWith("--")) opts[a.slice(2)] = argv[++i];
  else positional.push(a);
}
const dir = opts.dir ?? process.cwd();

function die(msg, code = 1) {
  console.error(`changelog: ${msg}`);
  process.exit(code);
}

// --------------------------------------------------------------------- detecção
function detect() {
  const files = existsSync(dir) ? readdirSync(dir) : [];
  const manifest = MANIFESTS.find((m) => files.includes(m)) ?? files.find((f) => f.endsWith(".csproj")) ?? null;
  const upper = files.includes("CHANGELOG.md");
  const lower = files.includes("changelog.md");
  const isVault = files.includes(".obsidian");
  let mode = opts.mode ?? null;
  if (!mode) {
    if (upper || manifest) mode = "software";
    else if (lower || isVault) mode = "wiki";
  }
  const file = opts.file ?? (mode === "wiki" ? "changelog.md" : mode === "software" ? "CHANGELOG.md" : null);
  let manifestVersion = null;
  if (manifest === "package.json") manifestVersion = JSON.parse(readFileSync(join(dir, manifest), "utf8")).version ?? null;
  const exists = file ? existsSync(join(dir, file)) : false;
  const latest = exists ? parse(read(file)).entries.find((e) => !e.unreleased)?.label ?? null : null;
  return { mode, file, exists, manifest, manifestVersion, latestRelease: latest, isVault };
}

function requireMode() {
  const d = detect();
  if (!d.mode) die("não deu para saber se é software ou wiki. Rode de novo com --mode software ou --mode wiki.", 2);
  return d;
}

const read = (file) => readFileSync(join(dir, file), "utf8");
const write = (file, text) => writeFileSync(join(dir, file), text.replace(/\n{3,}/g, "\n\n").replace(/\s*$/, "\n"));

// ------------------------------------------------------------------- parse/print
// Estrutura: header (linhas antes da primeira "## ["), entradas e rodapé de links.
function parse(text) {
  const lines = text.split("\n");
  const header = [];
  const entries = [];
  const links = [];
  let current = null;
  for (const line of lines) {
    if (/^\[[^\]]+\]:\s*\S+/.test(line)) {
      links.push(line);
      continue;
    }
    const h2 = line.match(/^## \[([^\]]+)\](.*)$/);
    if (h2) {
      current = { label: h2[1], rest: h2[2], unreleased: h2[1].toLowerCase() === "unreleased", preface: [], categories: [] };
      entries.push(current);
      continue;
    }
    if (!current) {
      header.push(line);
      continue;
    }
    const h3 = line.match(/^### (.+)$/);
    if (h3) {
      current.categories.push({ name: h3[1].replace(/^⚠️\s*/, "").trim(), raw: h3[1], lines: [] });
      continue;
    }
    if (current.categories.length) current.categories.at(-1).lines.push(line);
    else current.preface.push(line);
  }
  return { header, entries, links };
}

function print({ header, entries, links }) {
  const out = [header.join("\n").replace(/\s*$/, "")];
  for (const e of entries) {
    out.push(`## [${e.label}]${e.rest}`);
    const preface = e.preface.join("\n").trim();
    if (preface) out.push(preface);
    for (const c of e.categories) {
      const body = c.lines.filter((l) => l.trim() !== "-").join("\n").trim();
      if (!body) continue; // categoria vazia some
      out.push(`### ${c.raw}\n\n${body}`);
    }
  }
  if (links.length) out.push(links.join("\n"));
  return out.join("\n\n") + "\n";
}

function normalizeCategory(name, mode) {
  const allowed = mode === "wiki" ? WIKI_CATEGORIES : SOFTWARE_CATEGORIES;
  const found = allowed.find((c) => c.toLowerCase() === name.replace(/^⚠️\s*/, "").toLowerCase());
  if (!found) die(`categoria inválida "${name}" no modo ${mode}. Use: ${allowed.join(", ")}.`, 2);
  return found;
}

// --------------------------------------------------------------------- datas
function today() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return { iso: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, br: `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}` };
}
const isoDate = () => opts.date ?? today().iso;
const brDate = () => {
  if (!opts.date) return today().br;
  const [y, m, d] = opts.date.split("-");
  return `${d}/${m}/${y}`;
};

// ------------------------------------------------------------------ templates
function template(mode, version) {
  if (mode === "wiki") {
    return `# Changelog

Todas as mudanças desta documentação são registradas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/), adaptado para documentação: entradas por data (DD/MM/YYYY), sem versionamento semântico. Categorias: **Added** (criado), **Changed** (atualizado) e **Removed** (removido). Mais recentes no topo.

## [Unreleased]
`;
  }
  const date = isoDate();
  return `# Changelog

Todas as mudanças notáveis deste projeto são documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/),
e este projeto adere ao [Semantic Versioning](https://semver.org/lang/pt-BR/).

> **Versão atual:** \`${version}\` — última release em \`${date}\`.

## [Unreleased]

## [${version}] - ${date}

### Added

- Versão inicial do projeto.
`;
}

// ------------------------------------------------------------------- comandos
function cmdInit() {
  const d = requireMode();
  if (d.exists) die(`${d.file} já existe. Nada foi alterado.`, 2);
  const version = opts.version ?? d.manifestVersion ?? "0.1.0";
  if (d.mode === "software" && !SEMVER.test(version)) die(`versão inválida: ${version}`, 2);
  write(d.file, template(d.mode, version));
  console.log(`criado ${d.file} (modo ${d.mode}${d.mode === "software" ? `, versão ${version}` : ""})`);
}

function ensureUnreleased(doc) {
  let u = doc.entries.find((e) => e.unreleased);
  if (!u) {
    u = { label: "Unreleased", rest: "", unreleased: true, preface: [], categories: [] };
    doc.entries.unshift(u);
  }
  return u;
}

function cmdAdd() {
  const d = requireMode();
  if (!d.exists) die(`${d.file} não existe. Rode "init" antes.`, 2);
  const [catArg, ...words] = positional;
  const text = words.join(" ").trim();
  if (!catArg || !text) die('uso: add <Categoria> "<texto>"', 2);
  const category = normalizeCategory(catArg, d.mode);
  const doc = parse(read(d.file));
  ensureUnreleased(doc);

  let target;
  if (d.mode === "wiki") {
    const label = brDate();
    target = doc.entries.find((e) => e.label === label);
    if (!target) {
      target = { label, rest: "", unreleased: false, preface: [], categories: [] };
      const at = doc.entries.findIndex((e) => e.unreleased) + 1;
      doc.entries.splice(at, 0, target);
    }
  } else {
    target = doc.entries.find((e) => e.unreleased);
  }

  let cat = target.categories.find((c) => c.name === category);
  if (!cat) {
    cat = { name: category, raw: category === "Breaking Changes" ? "⚠️ Breaking Changes" : category, lines: [] };
    // Breaking Changes fica sempre no topo; categoria nova entra acima das existentes (cronologia reversa).
    if (category === "Breaking Changes" || !target.categories[0] || target.categories[0].name !== "Breaking Changes") target.categories.unshift(cat);
    else target.categories.splice(1, 0, cat);
  }
  const body = cat.lines.filter((l) => l.trim() !== "" && l.trim() !== "-");
  cat.lines = ["", `- ${text}`, ...body, ""];
  write(d.file, print(doc));
  console.log(`${d.file}: [${target.label}] → ${category} → "${text}"`);
}

function bumpFor(entry, current) {
  const names = new Set(entry.categories.filter((c) => c.lines.some((l) => /^\s*-\s+\S/.test(l))).map((c) => c.name));
  if (names.size === 0) return null;
  const zero = current && SEMVER.test(current) && current.startsWith("0.");
  if (names.has("Breaking Changes") || names.has("Removed")) return zero ? "minor" : "major";
  if (names.has("Added") || names.has("Changed") || names.has("Deprecated")) return "minor";
  return "patch";
}

function cmdSuggest() {
  const d = requireMode();
  if (d.mode !== "software") die("suggest-bump só vale no modo software.", 2);
  const doc = parse(read(d.file));
  const u = doc.entries.find((e) => e.unreleased);
  const bump = u ? bumpFor(u, d.latestRelease) : null;
  if (!bump) die("[Unreleased] está vazio: nada para lançar.", 3);
  console.log(bump);
}

function nextVersion(current, bump) {
  if (SEMVER.test(bump)) return bump;
  const m = (current ?? "0.0.0").match(SEMVER);
  if (!m) die(`versão atual inválida: ${current}`);
  let [maj, min, pat] = m.slice(1, 4).map(Number);
  if (bump === "major") [maj, min, pat] = [maj + 1, 0, 0];
  else if (bump === "minor") [min, pat] = [min + 1, 0];
  else if (bump === "patch") pat += 1;
  else die(`bump inválido: ${bump} (use major, minor, patch ou X.Y.Z)`, 2);
  return `${maj}.${min}.${pat}`;
}

function greater(a, b) {
  const pa = a.match(SEMVER).slice(1, 4).map(Number);
  const pb = b.match(SEMVER).slice(1, 4).map(Number);
  for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pa[i] > pb[i];
  return a !== b && !a.includes("-") && b.includes("-");
}

function cmdRelease() {
  const d = requireMode();
  if (d.mode !== "software") die("release só vale no modo software (wiki não tem versão).", 2);
  if (!d.exists) die(`${d.file} não existe.`, 2);
  const doc = parse(read(d.file));
  const u = doc.entries.find((e) => e.unreleased);
  const current = d.latestRelease;
  const bump = positional[0] ?? (u && bumpFor(u, current));
  if (!u || !bumpFor(u, current)) die("[Unreleased] está vazio: nada para lançar.", 3);
  const version = nextVersion(current, bump);
  if (current && SEMVER.test(current) && !greater(version, current)) die(`a versão ${version} não é maior que ${current}.`, 2);
  const date = isoDate();

  const released = { ...u, label: version, rest: ` - ${date}`, unreleased: false };
  const fresh = { label: "Unreleased", rest: "", unreleased: true, preface: [], categories: [] };
  doc.entries.splice(doc.entries.indexOf(u), 1, fresh, released);

  // bloco "Versão atual", se existir
  doc.header = doc.header.map((l) =>
    /^>\s*\*\*Versão atual:\*\*/.test(l) ? `> **Versão atual:** \`${version}\` — última release em \`${date}\`.` : l,
  );

  // links de comparação, se existirem
  const unrel = doc.links.findIndex((l) => /^\[Unreleased\]:/i.test(l));
  if (unrel >= 0) {
    const url = doc.links[unrel].replace(/^\[Unreleased\]:\s*/i, "");
    const base = url.match(/^(.*)\/compare\//)?.[1];
    if (base) {
      const newLinks = [`[Unreleased]: ${base}/compare/v${version}...HEAD`];
      newLinks.push(current ? `[${version}]: ${base}/compare/v${current}...v${version}` : `[${version}]: ${base}/releases/tag/v${version}`);
      doc.links.splice(unrel, 1, ...newLinks);
    }
  }
  write(d.file, print(doc));

  let manifestNote = "";
  if (!opts.noManifest && d.manifest === "package.json") {
    const p = join(dir, "package.json");
    const raw = readFileSync(p, "utf8");
    writeFileSync(p, raw.replace(/("version"\s*:\s*")[^"]*(")/, `$1${version}$2`));
    manifestNote = " e package.json";
  } else if (d.manifest && d.manifest !== "package.json") {
    manifestNote = ` (atualize a versão em ${d.manifest} à mão)`;
  }
  console.log(`release ${version} (${date}): ${d.file}${manifestNote}`);
  console.log(`próximos passos: git commit -am "chore(release): v${version}" && git tag -a v${version} -m "v${version}"`);
}

function cmdCheck() {
  const d = requireMode();
  if (!d.exists) die(`${d.file} não existe.`, 2);
  const text = read(d.file);
  const doc = parse(text);
  const problems = [];
  const first = doc.entries[0];
  if (!first || !first.unreleased) problems.push("[Unreleased] precisa ser a primeira entrada");
  if (doc.entries.filter((e) => e.unreleased).length > 1) problems.push("há mais de uma [Unreleased]");
  if (/^\s*-\s*$/m.test(text)) problems.push("há itens vazios ('-')");
  const releases = doc.entries.filter((e) => !e.unreleased);
  if (d.mode === "software") {
    for (const e of releases) {
      if (!SEMVER.test(e.label)) problems.push(`versão inválida: [${e.label}]`);
      if (!/^ - \d{4}-\d{2}-\d{2}$/.test(e.rest)) problems.push(`[${e.label}] sem data ISO (use "## [X.Y.Z] - YYYY-MM-DD")`);
    }
    for (let i = 1; i < releases.length; i++) {
      const [a, b] = [releases[i - 1].label, releases[i].label];
      if (SEMVER.test(a) && SEMVER.test(b) && !greater(a, b)) problems.push(`ordem errada: [${a}] deveria ser maior que [${b}]`);
    }
    if (d.manifestVersion && releases[0] && d.manifestVersion !== releases[0].label)
      problems.push(`package.json está em ${d.manifestVersion}, mas a última release do changelog é ${releases[0].label}`);
    const current = doc.header.find((l) => /Versão atual:/.test(l));
    if (current && releases[0] && !current.includes(`\`${releases[0].label}\``))
      problems.push(`bloco "Versão atual" não mostra ${releases[0].label}`);
    for (const e of doc.entries) for (const c of e.categories)
      if (!SOFTWARE_CATEGORIES.includes(c.name)) problems.push(`categoria desconhecida em [${e.label}]: ${c.raw}`);
  } else {
    const toDate = (l) => { const m = l.match(/^(\d{2})\/(\d{2})\/(\d{4})/); return m ? `${m[3]}${m[2]}${m[1]}` : null; };
    for (const e of releases) if (!toDate(e.label)) problems.push(`data inválida na wiki: [${e.label}] (use DD/MM/YYYY)`);
    for (let i = 1; i < releases.length; i++) {
      const [a, b] = [toDate(releases[i - 1].label), toDate(releases[i].label)];
      if (a && b && a < b) problems.push(`ordem errada: [${releases[i - 1].label}] é anterior a [${releases[i].label}]`);
    }
    for (const e of doc.entries) for (const c of e.categories)
      if (!WIKI_CATEGORIES.includes(c.name)) problems.push(`categoria não usada na wiki em [${e.label}]: ${c.raw}`);
  }
  if (problems.length) {
    console.error(`${d.file}: ${problems.length} problema(s)\n- ${problems.join("\n- ")}`);
    process.exit(1);
  }
  console.log(`${d.file}: ok (${d.mode}, ${releases.length} entrada(s))`);
}

const commands = {
  detect: () => console.log(JSON.stringify(detect(), null, 2)),
  init: cmdInit,
  add: cmdAdd,
  "suggest-bump": cmdSuggest,
  release: cmdRelease,
  check: cmdCheck,
};
if (!commands[command]) {
  console.error(readFileSync(new URL(import.meta.url), "utf8").split("\n").slice(1, 11).map((l) => l.replace(/^\/\/ ?/, "")).join("\n"));
  process.exit(command ? 2 : 0);
}
commands[command]();
