import { execFileSync } from "node:child_process";
import { readlinkSync } from "node:fs";

// Playwright stops `astro preview`, but the workerd processes it started can
// outlive it and keep the port busy for the next run. Stop every process
// named exactly workerd whose working directory is this project, by PID.
// Matching the name, not the command line, keeps a shell that merely
// mentions "workerd" safe.
function workerdPids(): string[] {
  try {
    return execFileSync("pgrep", ["-x", "workerd"], { encoding: "utf8" })
      .split("\n")
      .filter(Boolean);
  } catch {
    return []; // pgrep exits 1 when nothing matches.
  }
}

export default function globalTeardown(): void {
  const root = process.cwd();
  for (const pid of workerdPids()) {
    try {
      if (readlinkSync(`/proc/${pid}/cwd`).startsWith(root)) {
        process.kill(Number(pid));
      }
    } catch {
      // The process is gone or not ours.
    }
  }
}
