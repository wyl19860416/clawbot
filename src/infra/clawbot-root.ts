import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

type ResolveParams =
  | string
  | {
      cwd?: string;
      argv1?: string;
      moduleUrl?: string;
    }
  | undefined;

/**
 * Compatibility shim for imports: "../infra/clawbot-root.js"
 * Supports both:
 *   - resolveclawbotPackageRoot("/some/dir")
 *   - await resolveclawbotPackageRoot({ cwd, argv1, moduleUrl })
 */
export async function resolveclawbotPackageRoot(params?: ResolveParams): Promise<string> {
  let startDir: string | undefined;

  if (typeof params === "string") {
    startDir = params;
  } else if (params && typeof params === "object") {
    // Prefer explicit cwd
    if (params.cwd) startDir = params.cwd;

    // argv1 might be a path to node or an entry script; try to use its directory if it looks like a path
    if (!startDir && params.argv1) {
      const maybePath = params.argv1;
      if (maybePath.includes("/") || maybePath.includes("\\")) {
        startDir = path.dirname(maybePath);
      }
    }

    // moduleUrl is like import.meta.url; convert to a directory
    if (!startDir && params.moduleUrl) {
      try {
        startDir = path.dirname(fileURLToPath(params.moduleUrl));
      } catch {
        // ignore
      }
    }
  }

  // Fallback to this file location
  let dir = startDir ?? path.dirname(fileURLToPath(import.meta.url));

  for (let i = 0; i < 50; i++) {
    const pkg = path.join(dir, "package.json");
    if (fs.existsSync(pkg)) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }

  // last resort: two levels up from src/infra
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
}
