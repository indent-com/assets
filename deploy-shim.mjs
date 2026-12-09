// Usage, from an app folder: node /path/to/deploy-shim.mjs --name <name>   (redeploys: --name is optional once indent.json exists)
// Works around @indent-com/cli 0.1.28, whose single-call deploy the server now rejects ("app: expected string"): it runs the CLI's
// deploy but does the new git-backed flow itself (prepare-deploy, commit, push to the app repo, deploy with commitSha). Writes indent.json.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const self = fileURLToPath(import.meta.url);

if (!process.env.DEPLOY_SHIM_HOOK) {
  const args = process.argv.slice(2);
  const i = args.indexOf("--name");
  if (i >= 0 && args[i + 1]) args.splice(i, 2, `--name=${args[i + 1]}`);
  const r = spawnSync("npx", ["-y", "@indent-com/cli@0.1.28", "app", "deploy", ...args], {
    stdio: "inherit",
    env: { ...process.env, DEPLOY_SHIM_HOOK: "1", NODE_OPTIONS: `${process.env.NODE_OPTIONS ?? ""} --import ${pathToFileURL(self).href}`.trim() },
  });
  process.exit(r.status ?? 1);
} else {
  const root = process.cwd();
  const has = (k) => spawnSync("git", ["config", k], { cwd: root, encoding: "utf8" }).stdout.trim();
  const ident = () => (has("user.name") && has("user.email") ? [] : ["-c", "user.name=Indent", "-c", "user.email=noreply@indent.com"]);
  const git = (args, ok = false) => {
    const r = spawnSync("git", [...ident(), ...args], { cwd: root, encoding: "utf8" });
    if (r.status !== 0 && !ok) throw new Error(`git ${args[0]} failed: ${r.stderr}`);
    return r;
  };
  const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  const orig = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    const u = String(url);
    if (!u.endsWith("/apps/deploy")) return orig(url, init);
    const body = JSON.parse(init.body);
    const base = u.slice(0, -"/apps/deploy".length);
    const prep = await orig(`${base}/apps/prepare-deploy`, { ...init, body: JSON.stringify({ app: body.app, name: body.name }) });
    const p = await prep.json().catch(() => null);
    if (!prep.ok) return json(prep.status, p ?? { message: `Prepare deploy failed: HTTP ${prep.status}` });
    writeFileSync(join(root, "indent.json"), JSON.stringify({ app: p.app.id }, null, 2) + "\n");
    if (!existsSync(join(root, ".git"))) git(["init", "-q", "-b", p.defaultBranch]);
    const ignPath = join(root, ".gitignore");
    const ign = existsSync(ignPath) ? readFileSync(ignPath, "utf8") : "";
    const need = ["node_modules/", "dist/"].filter((l) => !ign.split("\n").includes(l));
    if (need.length) writeFileSync(ignPath, ign + (ign.endsWith("\n") || !ign ? "" : "\n") + need.join("\n") + "\n");
    git(["add", "-A"]);
    const noHead = git(["rev-parse", "--verify", "HEAD"], true).status !== 0;
    const staged = git(["diff", "--cached", "--quiet"], true).status !== 0;
    if (noHead || staged) git(["commit", "-q", "--allow-empty", "-m", "Deploy app"]);
    const f = git(["fetch", "-q", p.remoteUrl, `refs/heads/${p.defaultBranch}`], true);
    if (f.status === 0 && git(["merge-base", "--is-ancestor", "FETCH_HEAD", "HEAD"], true).status !== 0)
      git(["merge", "-q", "-m", "Merge the app's latest changes", "--allow-unrelated-histories", "-X", "ours", "FETCH_HEAD"]);
    const pushed = git(["push", "-q", p.remoteUrl, `HEAD:refs/heads/${p.defaultBranch}`], true);
    if (pushed.status !== 0) return json(500, { message: `Could not push app commit: ${pushed.stderr.replaceAll(p.remoteUrl, "<remote>")}` });
    const commitSha = git(["rev-parse", "HEAD"]).stdout.trim();
    const r = await orig(url, { ...init, body: JSON.stringify({ app: p.app.id, commitSha, files: body.files, manifest: body.manifest }) });
    const d = await r.json().catch(() => null);
    if (!r.ok) return json(r.status, d ?? { message: `Deploy failed: HTTP ${r.status}` });
    return json(200, { ...d, created: p.created });
  };
}
