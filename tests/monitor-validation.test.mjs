import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { runMonitorChecks } from "../scripts/monitor-checks.mjs";

function makeFixture(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "bdac-monitor-checks-"));
  for (const file of files) {
    const absolute = path.join(root, file);
    fs.mkdirSync(path.dirname(absolute), { recursive: true });
    fs.writeFileSync(absolute, "// fixture\n");
  }
  return root;
}

test("monitor checks run without package.json and use the repository's native test command", () => {
  const root = makeFixture([
    "scripts/validate-admission-data.cjs",
    "scripts/integrate-admission-data.cjs",
    "scripts/check-release.cjs",
    "scripts/build.cjs",
    "scripts/smoke-test.cjs",
    "tests/sample.test.cjs",
    "tests/sample.test.mjs"
  ]);
  const commands = [];
  const result = runMonitorChecks({
    root,
    runCommand: (command) => {
      commands.push(command);
      return { ok: true };
    }
  });

  assert.equal(fs.existsSync(path.join(root, "package.json")), false);
  assert.equal(result.ok, true);
  assert.deepEqual(commands, [
    "node scripts/validate-admission-data.cjs",
    "node scripts/integrate-admission-data.cjs",
    "node --test tests/*.test.cjs tests/*.test.mjs",
    "node scripts/check-release.cjs",
    "node scripts/build.cjs",
    "node scripts/smoke-test.cjs"
  ]);
});

test("monitor checks stop at the first failed command and report its step", () => {
  const root = makeFixture([
    "scripts/validate-admission-data.cjs",
    "scripts/integrate-admission-data.cjs",
    "scripts/build.cjs",
    "scripts/smoke-test.cjs",
    "tests/sample.test.cjs"
  ]);
  const commands = [];
  const result = runMonitorChecks({
    root,
    runCommand: (command) => {
      commands.push(command);
      return command === "node --test tests/*.test.cjs tests/*.test.mjs"
        ? { ok: false, error: "synthetic test failure" }
        : { ok: true };
    }
  });

  assert.equal(result.ok, false);
  assert.equal(result.step, "tests");
  assert.equal(result.error, "synthetic test failure");
  assert.deepEqual(commands, [
    "node scripts/validate-admission-data.cjs",
    "node scripts/integrate-admission-data.cjs",
    "node --test tests/*.test.cjs tests/*.test.mjs"
  ]);
});

test("monitor checks fail clearly when required validation or build scripts are missing", () => {
  const root = makeFixture([]);
  const result = runMonitorChecks({
    root,
    runCommand: () => {
      throw new Error("must not run without required scripts");
    }
  });

  assert.equal(result.ok, false);
  assert.equal(result.step, "validate-admission-data");
  assert.match(result.error, /missing/i);
});

test("source monitor commits validated changes before rebasing main", () => {
  const workflow = fs.readFileSync(
    path.join(process.cwd(), ".github/workflows/source-monitor.yml"),
    "utf8"
  );
  const commitIndex = workflow.indexOf(
    'git commit -m "chore(data): auto-update verified admission notice"'
  );
  const rebaseIndex = workflow.indexOf("git pull --rebase origin main");
  const pushIndex = workflow.indexOf("git push origin main");

  assert.notEqual(commitIndex, -1, "the validated update commit command must exist");
  assert.notEqual(rebaseIndex, -1, "the main-branch rebase command must exist");
  assert.notEqual(pushIndex, -1, "the main-branch push command must exist");
  assert.ok(
    commitIndex < rebaseIndex && rebaseIndex < pushIndex,
    "commit staged updates before pulling/rebasing, then push the rebased commit"
  );
});
