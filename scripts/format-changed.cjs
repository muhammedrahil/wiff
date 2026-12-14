const fs = require("node:fs");
const { execFileSync, spawnSync } = require("node:child_process");

// Pass paths as arguments, never as a shell command. Ignore generated/private files
// through .prettierignore, and leave untouched legacy source out of this review.
const changed = [
  ...execFileSync("git", ["diff", "--name-only", "--diff-filter=ACM", "-z", "HEAD"])
    .toString()
    .split("\0"),
  ...execFileSync("git", ["ls-files", "--others", "--exclude-standard", "-z"])
    .toString()
    .split("\0"),
];
const files = [...new Set(changed)].filter(
  (file) => /\.(?:[cm]?js|tsx?|json|css|md)$/.test(file) && fs.existsSync(file),
);
if (files.length) {
  const result = spawnSync(
    process.execPath,
    [
      require.resolve("prettier/bin/prettier.cjs"),
      process.argv.includes("--check") ? "--check" : "--write",
      "--",
      ...files,
    ],
    { stdio: "inherit", windowsHide: true },
  );
  process.exitCode = result.status ?? 1;
}
