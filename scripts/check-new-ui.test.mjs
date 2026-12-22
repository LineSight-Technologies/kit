import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { additions } from "./check-new-ui.mjs";

const script = fileURLToPath(new URL("./check-new-ui.mjs", import.meta.url));
const rules = (text, before = "") => additions("src/pages/Editor.tsx", before, text).map((e) => e.use);

test("maps new controls to the existing components", () => {
  const result = rules('<><table/><button/><input/><textarea/><select/><dialog/><h1/></>');
  assert.deepEqual(result.map((s) => s.split(" ")[0]), ["Table", "Button", "Input", "Textarea", "Select", "Dialog", "PageHeader"]);
  assert.deepEqual(rules('<><input type={"checkbox"}/><input type="radio"/><input type="file"/><input type="hidden"/></>'),
    ["Checkbox", "RadioGroup", "FileButton"]);
});

test("reports new overlays, roles and literal colors", () => {
  assert.deepEqual(rules('<><div role="dialog"/><span role={"switch"}/><div className="inset-0 flex fixed"/></>'),
    ["Dialog", "Switch", "Dialog or Sheet for an overlay"]);
  assert.equal(rules('<><div className="bg-[#fac]"/><div className={"dark:text-red-500"}/></>').length, 2);
});

test("leaves kit composition, semantic containers, comments and snippets alone", () => {
  assert.deepEqual(rules('import { RecordList, Button, DataTable } from "@linesight/kit";\n' +
    'const code = "<table/>"; /* <button/> */\n' +
    'export function List(){ return <RecordList header={{ title: "PO" }}><section className="bg-surface-card">' +
    '<DataTable toolbarActions={<Button/>} rowActions={more} /></section></RecordList> }'), []);
});

test("follows legacy imports, aliases and namespaces only at new use sites", () => {
  const imports = 'import { Button as B, type Props } from "@/components/ui/button";\n' +
    'import * as D from "@radix-ui/react-dialog"; import Select from "../components/ui/select";';
  assert.deepEqual(rules(imports), []);
  assert.equal(rules(imports + "<><B/><D.Root/><Select/></>").length, 3);
  assert.equal(additions("src/components/Form.tsx", "", 'import B from "./ui/button"; <B/>').length, 1);
  assert.equal(rules(imports + "<><B/><B/></>", imports + "<B/>").length, 1);
});

test("label, prop, formatting, style, wrapper and ordering changes do not reopen old UI", () => {
  const original = 'function Legacy() {return <><button id="save">Add</button><table/><div/></>}';
  assert.deepEqual(rules('function Legacy(){return <><table className="old"/><div className="text-gray-500">' +
    '<button disabled\n onClick={save}>Save</button></div></>}', original), []);
  assert.deepEqual(rules("function NewName(){return <button>Save</button>}", "function OldName(){return <button>Save</button>}"), []);
  assert.deepEqual(rules("const Fix = () => null", original), []);
});

test("a new control inserted above an old one reports the correct line", () => {
  const before = "export function Old(){ return <button>Old</button> }";
  const after = "export function Old(){ return <>\n  <button>New</button>\n  <button>Old</button>\n</> }";
  const result = additions("src/Old.tsx", before, after);
  assert.deepEqual(result.map((e) => [e.tag, e.line, e.column]), [["button", 2, 3]]);
  assert.equal(rules(after.replace("New", "Old"), before).length, 1);
});

test("new actions above edited controls keep the right location", () => {
  const before = "<><button onClick={attach}>Attach</button><button onClick={send}>Send</button></>";
  const after = "<>\n<button onClick={clear}>Clear</button>\n" +
    "<button disabled onClick={attach}>File</button>\n<button data-send onClick={send}>Send</button></>";
  assert.deepEqual(additions("src/ChatInput.tsx", before, after).map((r) => r.line), [2]);
});

test("an existing module can contain newly built UI, including wrapped components", () => {
  const old = "function Legacy(){return <table/>}";
  assert.deepEqual(rules(old + "\nconst Add = memo(()=><button/>);", old), ["Button or IconButton"]);
  assert.equal(rules("const New = ()=><table id='new'/>", old).length, 1);
});

function repo(t) {
  const dir = mkdtempSync(join(tmpdir(), "kit-ui-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = (...args) => execFileSync("git", args, { cwd: dir, encoding: "utf8" }).trim();
  const write = (file, text) => {
    mkdirSync(dirname(join(dir, file)), { recursive: true });
    writeFileSync(join(dir, file), text);
  };
  const commit = () => {
    git("add", "-A");
    git("-c", "user.name=Test", "-c", "user.email=test@example.com", "-c", "commit.gpgsign=false", "commit", "-qm", "fixture");
    return git("rev-parse", "HEAD");
  };
  const run = (args, env = {}, cwd = dir) => {
    const result = spawnSync(process.execPath, [script, ...args], {
      cwd, encoding: "utf8", env: { ...process.env, GITHUB_ACTIONS: "false", ...env },
    });
    return { status: result.status, log: result.stdout + result.stderr };
  };
  git("init", "-q");
  write("src/Old list.tsx", "export const Old = () => <button>Old</button>;");
  const base = commit();
  return { dir, git, write, commit, run, base };
}

test("real local diff includes untracked UI, skips fixtures, tests and vendored kit, and recovers", (t) => {
  const { git, write, run } = repo(t);
  git("mv", "src/Old list.tsx", "src/Renamed.tsx");
  for (const name of ["src/Mock.test.tsx", "src/X.stories.jsx", "src/__fixtures__/Old.tsx", "src/__generated__/Auto.tsx", "packages/kit/src/Example.tsx"]) {
    write(name, "<table/>");
  }
  write("src/Fresh view.jsx", "export default () => <button>New</button>");
  const failure = run([]);
  assert.equal(failure.status, 1, failure.log);
  assert.match(failure.log, /Fresh view\.jsx:1:\d+ .*Button/);
  assert.doesNotMatch(failure.log, /Renamed|Example|Mock|stories|fixtures/);
  write("src/Fresh view.jsx", 'import {Button} from "@linesight/kit"; export default () => <Button>New</Button>');
  assert.equal(run([]).status, 0);
});

test("compares the entire PR, annotates new controls only and supports a shallow Actions checkout", (t) => {
  const { dir, write, commit, run, base } = repo(t);
  write("src/Old list.tsx", "export const Old = () => <button disabled>Revised</button>;\nconst New = () => <table/>;");
  commit();
  write("README.md", "later, unrelated commit");
  const head = commit();
  const event = join(dir, "event.json");
  write("event.json", JSON.stringify({ pull_request: { base: { sha: base } }, before: base }));
  const env = { GITHUB_ACTIONS: "true", GITHUB_EVENT_NAME: "pull_request", GITHUB_EVENT_PATH: event, GITHUB_SHA: head };
  const clone = join(dir, "checkout");
  execFileSync("git", ["clone", "-q", "--depth=1", pathToFileURL(dir).href, clone]);
  const pr = run(["src"], env, clone);
  assert.equal(pr.status, 1, pr.log);
  assert.match(pr.log, /::error file=src\/Old list\.tsx,line=2,.*DataTable/);
  assert.doesNotMatch(pr.log, /New <button>/);
  const pushed = run(["--warn", "src"], { ...env, GITHUB_EVENT_NAME: "push" });
  assert.equal(pushed.status, 0, pushed.log);
  assert.match(pushed.log, /::warning file=src/);
  assert.equal(run(["--base", base, "--head", head, "."], {}, join(dir, "src")).status, 1);
});

test("an invalid base never becomes an empty comparison or a scan of every file", (t) => {
  const { run } = repo(t);
  const bad = run(["--base", "no-such-commit", "--warn"]);
  assert.equal(bad.status, 2);
  assert.match(bad.log, /could not compare/);
  assert.doesNotMatch(bad.log, /New <button>/);
});

test("scheduled and manual full suites do not scan old UI without an explicit range", (t) => {
  const { run, write, base } = repo(t);
  write("src/New.tsx", "<table/>");
  for (const event of ["schedule", "workflow_dispatch"]) {
    const env = { GITHUB_ACTIONS: "true", GITHUB_EVENT_NAME: event };
    const result = run(["src"], env);
    assert.equal(result.status, 0, result.log);
    assert.match(result.log, /no change range/);
    assert.doesNotMatch(result.log, /New <table>/);
  }
  assert.equal(run(["--base", base], { GITHUB_ACTIONS: "true", GITHUB_EVENT_NAME: "schedule" }).status, 1);
});
