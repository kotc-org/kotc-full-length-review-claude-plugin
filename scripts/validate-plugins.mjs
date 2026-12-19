#!/usr/bin/env node
// Zero-dependency validator for the four KOTC Full-Length Review platform packages:
// Claude, ChatGPT / OpenAI Agent Plugin, Gemini CLI, and Antigravity.
// Run from anywhere: node scripts/validate-plugins.mjs

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const NAME = "kotc-full-length-review";
const DISPLAY_NAME = "KOTC Full-Length Review";
const VERSION = "1.1.0";
const LICENSE_ID = "UNLICENSED";
const BASE_URL = "https://kotc-full-length-review-347848146862.us-east1.run.app";
const MCP_URL = `${BASE_URL}/mcp`;
const HOMEPAGE = `${BASE_URL}/about`;
const AUTHOR_NAME = "King of the Curve LLC";
const AUTHOR_URL = "https://kingofthecurve.org";
const SKILL_REL = join("skills", NAME, "SKILL.md");
const PRIVATE_TOOLS = [
  "get_my_study_snapshot",
  "get_my_subject_performance",
  "get_my_exam_progress",
  "list_my_full_length_attempts",
  "get_my_full_length_review",
  "explain_my_full_length_question",
];
const ANTIGRAVITY_KEYS = [
  "name",
  "displayName",
  "version",
  "description",
  "logo",
  "suggestedPrompts",
  "author",
  "homepage",
];
const MIDDLE_DOT = "\u00B7";

// Lowercase substrings that signal defensive hedging or AI-isms in shipped copy.
const BANNED_PHRASES = [
  "as an ai",
  "as a language model",
  "i'm sorry",
  "i apologize",
  "it's important to note",
  "it is important to note",
  "it's worth noting",
  "it is worth noting",
  "please note",
  "please be aware",
  "rest assured",
  "we believe",
  "we think",
  "should work",
  "may or may not",
  "may not be",
  "might not",
  "not guaranteed",
  "no guarantee",
  "to the best of our",
  "not evidence of",
  "submission candidate",
  "at this time",
  "hopefully",
  "honestly",
  "delve",
  "seamless",
  "leverage",
  "cutting-edge",
  "game-changer",
  "game changer",
  "unlock",
  "empower",
  "supercharge",
  "elevate your",
  "tapestry",
  "in today's fast-paced",
  "harness the power",
  "navigate the complexities",
];

// High-signal secret patterns. Values are never printed, only file and pattern name.
const SECRET_PATTERNS = [
  ["private key block", /-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP |ENCRYPTED )?PRIVATE KEY-----/],
  ["AWS access key", /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/],
  ["Google API key", /\bAIza[0-9A-Za-z_-]{35}\b/],
  ["GitHub token", /\b(?:ghp|gho|ghu|ghs|ghr)_[0-9A-Za-z]{36,}\b|\bgithub_pat_[0-9A-Za-z_]{40,}\b/],
  ["OpenAI or Anthropic key", /\bsk-(?:ant-|proj-)?[0-9A-Za-z_-]{20,}\b/],
  ["Slack token", /\bxox[abprs]-[0-9A-Za-z-]{10,}\b/],
  ["Stripe live key", /\b(?:sk|rk)_live_[0-9A-Za-z]{16,}\b/],
  ["JSON web token", /\beyJ[0-9A-Za-z_-]{10,}\.eyJ[0-9A-Za-z_-]{10,}\.[0-9A-Za-z_-]{10,}\b/],
  ["Google service account", /"type"\s*:\s*"service_account"/],
  ["credential assignment", /\b(?:api[_-]?key|client[_-]?secret|access[_-]?token|refresh[_-]?token|password|passwd)\b["']?\s*[:=]\s*["'][^"'\s]{8,}["']/i],
];

const TEXT_EXTENSIONS = new Set([".md", ".json", ".mjs", ".js", ".cjs", ".ts", ".txt", ".sh", ".yml", ".yaml", ".toml", ""]);
const SKIP_DIRS = new Set([".git", "node_modules"]);
// Files that legitimately contain the banned phrase list or scanner signatures.
const COPY_SCAN_EXEMPT = new Set([join("scripts", "validate-plugins.mjs"), join("scripts", "check-polinrider.sh")]);

const errors = [];
let checks = 0;

function check(condition, message) {
  checks += 1;
  if (!condition) errors.push(message);
  return Boolean(condition);
}

function rel(p) {
  return relative(ROOT, p).split(sep).join("/");
}

function readJson(relPath) {
  const abs = join(ROOT, relPath);
  if (!check(existsSync(abs), `${relPath}: file is missing`)) return null;
  try {
    const value = JSON.parse(readFileSync(abs, "utf8"));
    check(value && typeof value === "object" && !Array.isArray(value), `${relPath}: top level must be a JSON object`);
    return value;
  } catch (err) {
    check(false, `${relPath}: invalid JSON (${err.message})`);
    return null;
  }
}

function isPlainObject(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function checkFileRef(baseRel, ref, label) {
  if (!check(typeof ref === "string" && ref.startsWith("./"), `${label}: must be a relative "./" path`)) return;
  const target = resolve(ROOT, baseRel, ref);
  check(target.startsWith(join(ROOT, baseRel) + sep) || target === join(ROOT, baseRel), `${label}: path escapes its package`);
  check(existsSync(target), `${label}: ${rel(target)} does not exist`);
}

function checkSingleServer(relPath, servers, urlKey, extra = {}) {
  if (!check(isPlainObject(servers), `${relPath}: mcpServers must be an object`)) return;
  const keys = Object.keys(servers);
  check(keys.length === 1 && keys[0] === NAME, `${relPath}: mcpServers must contain exactly "${NAME}" (found ${JSON.stringify(keys)})`);
  const server = servers[NAME];
  if (!check(isPlainObject(server), `${relPath}: mcpServers.${NAME} must be an object`)) return;
  check(server[urlKey] === MCP_URL, `${relPath}: mcpServers.${NAME}.${urlKey} must be exactly ${MCP_URL}`);
  for (const [k, v] of Object.entries(extra)) {
    check(server[k] === v, `${relPath}: mcpServers.${NAME}.${k} must be ${JSON.stringify(v)}`);
  }
  for (const [k, v] of Object.entries(server)) {
    if (typeof v === "string" && /^[a-z]+:\/\//i.test(v)) {
      check(v === MCP_URL, `${relPath}: mcpServers.${NAME}.${k} points to an unexpected URL`);
    }
  }
  for (const forbidden of ["command", "args", "env", "headers"]) {
    check(!(forbidden in server), `${relPath}: mcpServers.${NAME} must not define "${forbidden}"`);
  }
}

function checkSkill(relPath) {
  const abs = join(ROOT, relPath);
  if (!check(existsSync(abs), `${relPath}: file is missing`)) return null;
  const text = readFileSync(abs, "utf8");
  const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (check(fm, `${relPath}: missing YAML frontmatter`)) {
    check(new RegExp(`^name:\\s*${NAME}\\s*$`, "m").test(fm[1]), `${relPath}: frontmatter name must be ${NAME}`);
    check(/^description:\s*\S.{20,}$/m.test(fm[1]), `${relPath}: frontmatter needs a description`);
  }
  checkToolCoverage(relPath, text);
  return text;
}

function checkToolCoverage(relPath, text) {
  for (const tool of PRIVATE_TOOLS) {
    check(text.includes(`\`${tool}\``), `${relPath}: does not document \`${tool}\``);
  }
}

// ---------- Shared ----------

const licenseText = existsSync(join(ROOT, "LICENSE")) ? readFileSync(join(ROOT, "LICENSE"), "utf8") : "";
check(licenseText.length > 0, "LICENSE: file is missing or empty");
check(/^UNLICENSED\b/.test(licenseText), "LICENSE: must start with UNLICENSED");
check(/Copyright \(c\) King of the Curve LLC/.test(licenseText), "LICENSE: must name Copyright King of the Curve LLC");
check(/All Rights Reserved/i.test(licenseText), "LICENSE: must state All Rights Reserved");
for (const oss of ["MIT License", "Apache License", "GNU General Public", "BSD ", "Mozilla Public", "Permission is hereby granted"]) {
  check(!licenseText.includes(oss), `LICENSE: must not contain open-source license text ("${oss}")`);
}

const logo = join(ROOT, "assets", "logo.png");
let logoBytes = null;
if (check(existsSync(logo), "assets/logo.png: file is missing")) {
  logoBytes = readFileSync(logo);
  check(logoBytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), "assets/logo.png: not a PNG file");
}

function checkLogoCopy(relPath) {
  const abs = join(ROOT, relPath);
  if (!check(existsSync(abs), `${relPath}: file is missing`)) return;
  if (logoBytes) check(readFileSync(abs).equals(logoBytes), `${relPath}: must be an exact copy of assets/logo.png`);
}

const rootSkill = checkSkill(SKILL_REL);

// ---------- Claude ----------

const claude = readJson(".claude-plugin/plugin.json");
if (claude) {
  check(claude.name === NAME, `.claude-plugin/plugin.json: name must be ${NAME}`);
  check(claude.displayName === DISPLAY_NAME, `.claude-plugin/plugin.json: displayName must be ${DISPLAY_NAME}`);
  check(claude.version === VERSION, `.claude-plugin/plugin.json: version must be ${VERSION}`);
  check(claude.license === LICENSE_ID, `.claude-plugin/plugin.json: license must be ${LICENSE_ID}`);
  check(typeof claude.description === "string" && claude.description.length >= 40, ".claude-plugin/plugin.json: description is too short");
  check(claude.homepage === HOMEPAGE, `.claude-plugin/plugin.json: homepage must be ${HOMEPAGE}`);
  check(claude.author?.name === AUTHOR_NAME, `.claude-plugin/plugin.json: author.name must be ${AUTHOR_NAME}`);
  if (claude.icon !== undefined) checkFileRef("", claude.icon, ".claude-plugin/plugin.json: icon");
}
const claudeMcp = readJson(".mcp.json");
if (claudeMcp) checkSingleServer(".mcp.json", claudeMcp.mcpServers, "url", { type: "http" });

// ---------- ChatGPT / OpenAI Agent Plugin ----------

const CHATGPT = "clients/chatgpt";
const chatgpt = readJson(`${CHATGPT}/plugin.json`);
if (chatgpt) {
  const f = `${CHATGPT}/plugin.json`;
  check(chatgpt.name === NAME, `${f}: name must be ${NAME}`);
  check(chatgpt.displayName === DISPLAY_NAME, `${f}: displayName must be ${DISPLAY_NAME}`);
  check(chatgpt.version === VERSION, `${f}: version must be ${VERSION}`);
  check(chatgpt.license === LICENSE_ID, `${f}: license must be ${LICENSE_ID}`);
  check(typeof chatgpt.description === "string" && chatgpt.description.length >= 40, `${f}: description is too short`);
  check(chatgpt.homepage === HOMEPAGE, `${f}: homepage must be ${HOMEPAGE}`);
  check(chatgpt.author?.name === AUTHOR_NAME, `${f}: author.name must be ${AUTHOR_NAME}`);
  check(chatgpt.skills === "./skills/", `${f}: skills must be "./skills/"`);
  check(chatgpt.mcpServers === "./mcp.json", `${f}: mcpServers must be "./mcp.json"`);
  check(chatgpt.logo === "./assets/logo.png", `${f}: logo must be "./assets/logo.png"`);
  checkFileRef(CHATGPT, chatgpt.skills, `${f}: skills`);
  checkFileRef(CHATGPT, chatgpt.mcpServers, `${f}: mcpServers`);
  checkFileRef(CHATGPT, chatgpt.logo, `${f}: logo`);
  if (chatgpt.interface !== undefined && check(isPlainObject(chatgpt.interface), `${f}: interface must be an object`)) {
    check(chatgpt.interface.displayName === DISPLAY_NAME, `${f}: interface.displayName must be ${DISPLAY_NAME}`);
    if (chatgpt.interface.logo !== undefined) checkFileRef(CHATGPT, chatgpt.interface.logo, `${f}: interface.logo`);
  }
}
const chatgptMcp = readJson(`${CHATGPT}/mcp.json`);
if (chatgptMcp) {
  check(Object.keys(chatgptMcp).join() === "mcpServers", `${CHATGPT}/mcp.json: only "mcpServers" is allowed at the top level`);
  checkSingleServer(`${CHATGPT}/mcp.json`, chatgptMcp.mcpServers, "url", { type: "http" });
}
checkLogoCopy(`${CHATGPT}/assets/logo.png`);
const chatgptSkill = checkSkill(`${CHATGPT}/${SKILL_REL.split(sep).join("/")}`);
if (rootSkill && chatgptSkill) check(chatgptSkill === rootSkill, `${CHATGPT}/${SKILL_REL}: must match the root skill`);
check(existsSync(join(ROOT, CHATGPT, "README.md")), `${CHATGPT}/README.md: file is missing`);

// ---------- Gemini CLI ----------

const GEMINI = "extensions/gemini-cli";
const gemini = readJson(`${GEMINI}/gemini-extension.json`);
if (gemini) {
  const f = `${GEMINI}/gemini-extension.json`;
  check(gemini.name === NAME, `${f}: name must be ${NAME}`);
  check(gemini.version === VERSION, `${f}: version must be ${VERSION}`);
  check(typeof gemini.description === "string" && gemini.description.length >= 40, `${f}: description is too short`);
  check(gemini.contextFileName === "GEMINI.md", `${f}: contextFileName must be GEMINI.md`);
  checkSingleServer(f, gemini.mcpServers, "httpUrl");
}
const geminiContextPath = join(ROOT, GEMINI, "GEMINI.md");
if (check(existsSync(geminiContextPath), `${GEMINI}/GEMINI.md: file is missing`)) {
  checkToolCoverage(`${GEMINI}/GEMINI.md`, readFileSync(geminiContextPath, "utf8"));
}

// ---------- Antigravity ----------

const ANTIGRAVITY = "clients/antigravity";
const antigravity = readJson(`${ANTIGRAVITY}/plugin.json`);
if (antigravity) {
  const f = `${ANTIGRAVITY}/plugin.json`;
  const keys = Object.keys(antigravity);
  const extra = keys.filter((k) => !ANTIGRAVITY_KEYS.includes(k));
  const missing = ANTIGRAVITY_KEYS.filter((k) => !keys.includes(k));
  check(extra.length === 0, `${f}: unexpected top-level keys ${JSON.stringify(extra)}`);
  check(missing.length === 0, `${f}: missing top-level keys ${JSON.stringify(missing)}`);
  check(antigravity.name === NAME, `${f}: name must be ${NAME}`);
  check(antigravity.displayName === DISPLAY_NAME, `${f}: displayName must be ${DISPLAY_NAME}`);
  check(antigravity.version === VERSION, `${f}: version must be ${VERSION}`);
  check(typeof antigravity.description === "string" && antigravity.description.length >= 40, `${f}: description is too short`);
  check(antigravity.logo === "./assets/logo.png", `${f}: logo must be "./assets/logo.png"`);
  checkFileRef(ANTIGRAVITY, antigravity.logo, `${f}: logo`);
  const prompts = antigravity.suggestedPrompts;
  if (check(Array.isArray(prompts) && prompts.length === 3, `${f}: suggestedPrompts must be an array of exactly 3 prompts`)) {
    prompts.forEach((p, i) => {
      check(typeof p === "string" && p.trim().length > 0 && p.length <= 80, `${f}: suggestedPrompts[${i}] must be a non-empty string of at most 80 characters`);
    });
    check(new Set(prompts).size === 3, `${f}: suggestedPrompts must be unique`);
  }
  const author = antigravity.author;
  if (check(isPlainObject(author), `${f}: author must be an object`)) {
    check(Object.keys(author).sort().join() === "name,url", `${f}: author must contain only name and url`);
    check(author.name === AUTHOR_NAME, `${f}: author.name must be ${AUTHOR_NAME}`);
    check(author.url === AUTHOR_URL, `${f}: author.url must be ${AUTHOR_URL}`);
  }
  check(antigravity.homepage === HOMEPAGE, `${f}: homepage must be ${HOMEPAGE}`);
}
const antigravityMcp = readJson(`${ANTIGRAVITY}/mcp_config.json`);
if (antigravityMcp) {
  check(Object.keys(antigravityMcp).join() === "mcpServers", `${ANTIGRAVITY}/mcp_config.json: only "mcpServers" is allowed at the top level`);
  checkSingleServer(`${ANTIGRAVITY}/mcp_config.json`, antigravityMcp.mcpServers, "url");
}
checkLogoCopy(`${ANTIGRAVITY}/assets/logo.png`);
const antigravitySkill = checkSkill(`${ANTIGRAVITY}/${SKILL_REL.split(sep).join("/")}`);
if (rootSkill && antigravitySkill) check(antigravitySkill === rootSkill, `${ANTIGRAVITY}/${SKILL_REL}: must match the root skill`);
check(existsSync(join(ROOT, ANTIGRAVITY, "README.md")), `${ANTIGRAVITY}/README.md: file is missing`);

// ---------- Cross-platform consistency ----------

const versions = [claude?.version, chatgpt?.version, gemini?.version, antigravity?.version];
check(versions.every((v) => v === VERSION), `all four manifests must share version ${VERSION} (found ${JSON.stringify(versions)})`);
checkToolCoverage("README.md", existsSync(join(ROOT, "README.md")) ? readFileSync(join(ROOT, "README.md"), "utf8") : "");

// ---------- Repository-wide copy, URL, and secret scan ----------

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue;
    const abs = join(dir, entry);
    const st = statSync(abs);
    if (st.isDirectory()) walk(abs, out);
    else if (st.isFile()) out.push(abs);
  }
  return out;
}

function extOf(p) {
  const base = p.split(sep).pop();
  const i = base.lastIndexOf(".");
  return i <= 0 ? "" : base.slice(i).toLowerCase();
}

const runHostPattern = /https?:\/\/[a-z0-9.-]*\.run\.app[^\s"'`)<>]*/gi;

for (const abs of walk(ROOT)) {
  const relPath = rel(abs);
  if (!TEXT_EXTENSIONS.has(extOf(abs))) continue;
  const text = readFileSync(abs, "utf8");

  check(!text.includes(MIDDLE_DOT), `${relPath}: contains a middle dot (U+00B7)`);

  for (const [label, pattern] of SECRET_PATTERNS) {
    check(!pattern.test(text), `${relPath}: matches secret pattern "${label}"`);
  }

  for (const url of text.match(runHostPattern) ?? []) {
    check(url.startsWith(`${BASE_URL}/`) || url === BASE_URL, `${relPath}: references an unexpected Cloud Run URL ${url}`);
  }
  check(!/http:\/\/kotc-full-length-review/i.test(text), `${relPath}: uses plain HTTP for the KOTC service`);

  if (COPY_SCAN_EXEMPT.has(relPath.split("/").join(sep))) continue;
  const lower = text.toLowerCase();
  for (const phrase of BANNED_PHRASES) {
    check(!lower.includes(phrase), `${relPath}: contains banned phrase "${phrase}"`);
  }
}

// ---------- Report ----------

if (errors.length > 0) {
  console.error(`Plugin validation FAILED: ${errors.length} of ${checks} checks failed.`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`Plugin validation passed: ${checks} checks across Claude, ChatGPT, Gemini CLI, and Antigravity.`);
