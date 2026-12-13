import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

function runShellCommand(command, root) {
  try {
    execSync(command, { cwd: root, stdio: "inherit" });
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error?.message || String(error) };
  }
}

/**
 * Run the same project-native checks used by the quality workflow.
 * The repository intentionally has no package.json; tests use Node's built-in runner.
 */
export function runMonitorChecks({ root = process.cwd(), runCommand } = {}) {
  const run = runCommand || ((command) => runShellCommand(command, root));
  const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));

  if (!exists("scripts/validate-admission-data.cjs")) {
    return {
      ok: false,
      step: "validate-admission-data",
      error: "Required script is missing: scripts/validate-admission-data.cjs"
    };
  }
  if (!exists("scripts/build.cjs")) {
    return {
      ok: false,
      step: "build",
      error: "Required script is missing: scripts/build.cjs"
    };
  }

  const steps = [
    { step: "validate-admission-data", command: "node scripts/validate-admission-data.cjs" }
  ];

  if (exists("scripts/integrate-admission-data.cjs")) {
    steps.push({
      step: "integrate-admission-data",
      command: "node scripts/integrate-admission-data.cjs"
    });
  }

  const testDirectory = path.join(root, "tests");
  const hasTests = fs.existsSync(testDirectory)
    && fs.readdirSync(testDirectory).some((name) => /\.test\.(?:cjs|mjs)$/.test(name));
  if (hasTests) {
    steps.push({
      step: "tests",
      command: "node --test tests/*.test.cjs tests/*.test.mjs"
    });
  }

  if (exists("scripts/check-release.cjs")) {
    steps.push({ step: "check-release", command: "node scripts/check-release.cjs" });
  }

  steps.push({ step: "build", command: "node scripts/build.cjs" });

  if (exists("scripts/smoke-test.cjs")) {
    steps.push({ step: "smoke-test", command: "node scripts/smoke-test.cjs" });
  }

  const completed = [];
  for (const item of steps) {
    let result;
    try {
      result = run(item.command, { cwd: root });
    } catch (error) {
      result = { ok: false, error: error?.message || String(error) };
    }

    if (!result?.ok) {
      return {
        ok: false,
        step: item.step,
        error: result?.error || "Command failed without an error message",
        completed
      };
    }
    completed.push(item.step);
  }

  return { ok: true, steps: completed };
}
