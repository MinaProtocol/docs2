#!/usr/bin/env node

/**
 * Generates static/llms.txt — the discovery / TOC layer of the docs, per the
 * https://llmstxt.org/ spec.
 *
 * Source of truth:
 *   - sidebars.js                 → hierarchy and which pages are surfaced
 *   - each .mdx file's frontmatter → title and description
 *
 * Companion to generate-llms-txt.mjs which produces the full corpus
 * (llms-full.txt). Both should be regenerated on every build so neither
 * drifts from the docs source.
 */

import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..");
const DOCS_DIR = join(ROOT, "docs");
const OUTPUT_FILE = join(ROOT, "static", "llms.txt");

const SITE_URL = "https://docs.minaprotocol.com";

const HEADER = `# Mina Protocol Documentation

> Mina is a lightweight blockchain powered by zero-knowledge proofs (zk-SNARKs). Unlike traditional blockchains, Mina maintains a constant ~22KB chain size. Developers build privacy-preserving smart contracts called zkApps using o1js, a TypeScript-based zk framework. The protocol uses Ouroboros Samasika proof-of-stake consensus.

This file is auto-generated from \`sidebars.js\` and the frontmatter of each documentation page. It indexes the docs for AI agents and other automation. The full content of every page is at [llms-full.txt](${SITE_URL}/llms-full.txt).

Every page also has a markdown twin: add \`.md\` to its URL (for example ${SITE_URL}/zkapps/tutorials/hello-world.md).
`;

// Read first by a coding agent, before the page index. o1js.dev/ai-tooling
// has a starter CLAUDE.md for o1js itself (provable types, circuit control
// flow, ZkProgram); these notes add what is specific to Mina: networks,
// versions and tools. Every note links the page that states it; keep each
// note true for the current releases.
const AGENT_NOTES = [
  {
    label: "Agent setup for o1js",
    url: "https://o1js.dev/ai-tooling/",
    description:
      "A starter CLAUDE.md (also AGENTS.md, GEMINI.md) from o1Labs: provable types instead of number/boolean, no if/return on provable values, ZkProgram shape, compile() before prove. The notes below add what is specific to Mina.",
  },
  {
    label: "Use o1js 3.1.0 or later",
    url: `${SITE_URL}/network-upgrades/mesa/requirements`,
    description:
      "Since the Mesa upgrade, nodes reject transactions made with o1js 2 or older. Write code for o1js 3, and use 3.1.0 or later: 3.1.0 fixes account-update security vulnerabilities and changes verification keys, so recompile and redeploy contracts built with 3.0.0. Examples written for o1js 1 or 2 need changes.",
  },
  {
    label: "Update the verification key after Mesa",
    url: `${SITE_URL}/network-upgrades/mesa/upgrade-steps/post-upgrade`,
    description:
      "A zkApp deployed before Mesa accepts no transactions until its verification key is set again with a key compiled by o1js 3.",
  },
  {
    label: "zkApp CLI 0.23.0 scaffolds",
    url: `${SITE_URL}/zkapps/tutorials/hello-world`,
    description:
      "`zk project` writes \"o1js\": \"^2.*\"; change it to \"^3.1.0\". `zk file` writes a placeholder test that does not compile; delete or replace it. Node.js 22.19.5 or later is required.",
  },
  {
    label: "Networks",
    url: `${SITE_URL}/mina-protocol`,
    description:
      "The public networks are mainnet and devnet; the networkID GraphQL query returns mina:mainnet or mina:devnet. Berkeley is the name of the June 2024 upgrade, not a running network.",
  },
  {
    label: "mina-signer network",
    url: `${SITE_URL}/mina-signer`,
    description:
      "new Client({ network: 'testnet' }) signs transactions for Devnet; the default is mainnet. A transaction signed for one network is rejected on the other.",
  },
  {
    label: "Events and actions",
    url: `${SITE_URL}/zkapps/writing-a-zkapp/feature-overview/fetch-events-and-actions`,
    description:
      "Nodes do not keep them; fetchEvents and fetchActions read them from an archive node (Archive Node API), so Mina.Network needs an archive endpoint.",
  },
  {
    label: "Local testing",
    url: `${SITE_URL}/zkapps/writing-a-zkapp/introduction-to-zkapps/testing-zkapps-lightnet`,
    description:
      "Mina.LocalBlockchain for unit tests; `zk lightnet start` for a local network with a daemon, an archive node and funded accounts.",
  },
];

// Top-level sidebar entries that are too internal-process to surface to AI
// agents. Add IDs/labels here to skip them.
const SKIP_LABELS = new Set(["Participate"]);

// Operator-facing facts that don't live as their own pages but matter for
// integrators. Injected as a separate section so AI agents see them without
// having to fetch the FAQ page.
const OPERATOR_FACTS = [
  {
    label: "Exchange Integration FAQ",
    url: `${SITE_URL}/node-operators/faq#exchange-integration`,
    description:
      "Account creation fee 1 MINA, mempool capacity 3000 transactions, recommended 15-block confirmation, no official broadcast nodes, do not require memos for deposits.",
  },
  {
    label: "Archive Node API GraphQL schema",
    url: `${SITE_URL}/archive-node-api/schema.graphql`,
    description:
      "The complete schema (SDL) of the Archive Node API 2.1 as a plain-text file; the introspection JSON is at /archive-node-api/schema.json. Root queries events, actions, blocks, networkState, verificationKeyUpdates, zkappCommands, userCommands, schemaVersion. GraphQL endpoint is the root path of a server; introspection is off by default.",
  },
  {
    label: "Daemon defaults",
    url: `${SITE_URL}/node-operators/validator-node/querying-data`,
    description:
      "GraphQL API on port 3085 by default; configurable via --rest-port.",
  },
  {
    label: "Lifecycle of a Payment",
    url: `${SITE_URL}/mina-protocol/lifecycle-of-a-payment`,
    description:
      "Transaction states from submission to finality, confirmation count vs reorg probability, what exchanges should wait for.",
  },
];

// ---------------------------------------------------------------------------

/** Find `<dir>/NN-<base>.mdx`, the file a number-prefixed doc id came from. */
async function findNumberPrefixed(dir, base) {
  try {
    const entries = await readdir(join(DOCS_DIR, dir));
    return entries.find((entry) =>
      /^\d+-/.test(entry) &&
      [".mdx", ".md"].some((ext) => entry === `${entry.match(/^\d+-/)[0]}${base}${ext}`)
    );
  } catch {
    return undefined;
  }
}

async function readFrontmatter(docId) {
  // A sidebar id has no number prefix: the site strips "01-" when it derives
  // an id from a file name, so `zkapps/tutorials/hello-world` is the id of
  // `zkapps/tutorials/01-hello-world.mdx`. Resolve both spellings, or every
  // number-prefixed page silently drops out of the index.
  const slash = docId.lastIndexOf("/");
  const dir = slash === -1 ? "" : docId.slice(0, slash + 1);
  const base = slash === -1 ? docId : docId.slice(slash + 1);
  const numbered = await findNumberPrefixed(dir, base);

  for (const ext of [".mdx", ".md"]) {
    const directPath = join(DOCS_DIR, `${docId}${ext}`);
    const indexPath = join(DOCS_DIR, docId, `index${ext}`);
    const numberedPath = numbered ? join(DOCS_DIR, dir, numbered) : null;
    for (const path of [directPath, indexPath, numberedPath].filter(Boolean)) {
      try {
        const content = await readFile(path, "utf-8");
        const match = content.match(/^---\s*\n([\s\S]*?)\n---/);
        if (!match) return { title: null, description: null };
        const fm = {};
        for (const line of match[1].split("\n")) {
          const m = line.match(/^(\w+):\s*(.+)$/);
          if (m) fm[m[1]] = m[2].replace(/^['"]|['"]$/g, "").trim();
        }
        return {
          title: fm.title ?? null,
          description: fm.description ?? null,
          slug: fm.slug ?? null,
        };
      } catch {
        /* try next path */
      }
    }
  }
  return null;
}

function docIdToUrl(docId) {
  return `${SITE_URL}/${docId}`.replace(/\/index$/, "");
}

// The sidebar often lists a category's landing page again as its first item,
// so the same page can come up twice. List each page once, where it first
// appears.
const listedUrls = new Set();

async function entryToBullet(docId, fallbackLabel) {
  const fm = await readFrontmatter(docId);
  if (!fm) return null; // file doesn't exist
  // An absolute `slug` replaces the path (the welcome page is `slug: /`).
  const url = fm.slug?.startsWith("/") ? `${SITE_URL}${fm.slug}` : docIdToUrl(docId);
  if (listedUrls.has(url)) return null;
  listedUrls.add(url);
  const title = fm.title || fallbackLabel || docId;
  const description = fm.description;
  if (!description) {
    return { url, line: null, missing: { docId, title } };
  }
  return { url, line: `- [${title}](${url}): ${description}` };
}

async function flattenCategory(items, fallbackLabel) {
  const bullets = [];
  const missingDescriptions = [];

  async function walk(item) {
    if (typeof item === "string") {
      const r = await entryToBullet(item);
      if (!r) return;
      if (r.missing) missingDescriptions.push(r.missing);
      else bullets.push(r.line);
      return;
    }
    if (item.type === "doc") {
      const r = await entryToBullet(item.id, item.label);
      if (!r) return;
      if (r.missing) missingDescriptions.push(r.missing);
      else bullets.push(r.line);
      return;
    }
    if (item.type === "link") {
      bullets.push(`- [${item.label}](${item.href}): External link.`);
      return;
    }
    if (item.type === "category") {
      // First the category's own landing page (if it has one)
      if (item.link?.type === "doc") {
        const r = await entryToBullet(item.link.id, item.label);
        if (r) {
          if (r.missing) missingDescriptions.push(r.missing);
          else bullets.push(r.line);
        }
      }
      for (const child of item.items ?? []) await walk(child);
    }
  }

  for (const it of items) await walk(it);
  return { bullets, missingDescriptions };
}

async function build() {
  const require = createRequire(pathToFileURL(`${ROOT}/`).href);
  const sidebars = require("./sidebars.js");
  const top = sidebars.docs;

  const sections = [];
  const allMissing = [];

  // Pages at the top level of the sidebar (the welcome page, the glossary)
  // go together in one section.
  const general = [];

  for (const entry of top) {
    if (typeof entry === "string") {
      const r = await entryToBullet(entry);
      if (r?.line) general.push(r.line);
      else if (r?.missing) allMissing.push(r.missing);
      continue;
    }
    if (SKIP_LABELS.has(entry.label)) continue;

    if (entry.type === "category") {
      // The category's own landing page, if linked, goes first. Resolve it
      // before the items so that it is the copy that is kept.
      const landing =
        entry.link?.type === "doc"
          ? await entryToBullet(entry.link.id, entry.label)
          : null;

      const { bullets, missingDescriptions } = await flattenCategory(
        entry.items ?? [],
        entry.label,
      );

      if (landing?.line) bullets.unshift(landing.line);
      else if (landing?.missing) missingDescriptions.push(landing.missing);

      // Report the pages without a description before an empty section is
      // dropped, or a section where no page has one disappears silently.
      allMissing.push(...missingDescriptions);
      if (bullets.length === 0) continue;
      sections.push({ heading: entry.label, bullets });
    } else if (entry.type === "doc") {
      const r = await entryToBullet(entry.id, entry.label);
      if (r?.line) {
        sections.push({ heading: entry.label, bullets: [r.line] });
      } else if (r?.missing) {
        allMissing.push(r.missing);
      }
    }
  }

  if (general.length > 0) sections.unshift({ heading: "General", bullets: general });

  // Append operator facts as their own H2
  sections.push({
    heading: "Operator-facing facts",
    bullets: OPERATOR_FACTS.map(
      (f) => `- [${f.label}](${f.url}): ${f.description}`,
    ),
  });

  // The agent notes go before the page index, so they are read first.
  sections.unshift({
    heading: "Before you write code",
    bullets: AGENT_NOTES.map(
      (f) => `- [${f.label}](${f.url}): ${f.description}`,
    ),
  });

  const body = sections
    .map((s) => `## ${s.heading}\n\n${s.bullets.join("\n")}`)
    .join("\n\n");

  const output = `${HEADER}\n${body}\n`;
  await writeFile(OUTPUT_FILE, output, "utf-8");

  const sizeKb = (output.length / 1024).toFixed(1);
  const linkedPages = sections.reduce((n, s) => n + s.bullets.length, 0);
  console.log(
    `Generated ${OUTPUT_FILE}: ${linkedPages} pages, ${sections.length} sections, ${sizeKb} KB`,
  );

  if (allMissing.length > 0) {
    console.warn(
      `\n${allMissing.length} sidebar pages skipped because their frontmatter has no \`description\`:`,
    );
    for (const m of allMissing.slice(0, 20)) {
      console.warn(`  ${m.docId} (${m.title})`);
    }
    if (allMissing.length > 20) {
      console.warn(`  ... and ${allMissing.length - 20} more`);
    }
    console.warn(
      `\nAdd a \`description:\` to the frontmatter of these pages to surface them in llms.txt.`,
    );
  }
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
