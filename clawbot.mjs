#!/usr/bin/env node
import { pathToFileURL } from "node:url";
import path from "node:path";

const here = path.dirname(new URL(import.meta.url).pathname);
const entry = pathToFileURL(path.join(here, "dist", "entry.js")).href;

try {
  await import(entry);
} catch (err) {
  console.error(err?.stack || String(err));
  process.exit(1);
}
