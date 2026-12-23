// Services a scene may explain (adr:jca/20261223001000): complete records, and scenes and films that keep the rules.
import assert from "node:assert/strict";
import { test } from "node:test";
import { files, read } from "./files.mjs";

const services = Object.fromEntries(read("_data/jca/services.yml").split(/^(?=[\w-]+:$)/m).filter((s) => /^[\w-]+:\n/.test(s)).map((s) => [s.slice(0, s.indexOf(":")), s]));
const field = (text, name) => text.match(new RegExp(`^ *${name}: *([^#\\n]*?) *(#.*)?$`, "m"))?.[1];
const scenes = Object.fromEntries(files.filter((f) => f.startsWith("_data/jca/scenes/")).map((f) => [f.slice(17, -4), read(f)]));

test("every service has a name, an owner, its rules and a notice that names the owner", (t) => {
  assert.equal(Object.keys(services).length, 6);
  for (const [id, s] of Object.entries(services)) {
    for (const k of ["name", "owner", "ko", "en"]) assert.ok(field(s, k), `${id}: ${k}`);
    assert.match(field(s, "rules"), /^https:\/\//);
    for (const k of ["ko", "en"]) assert.ok(field(s, k).includes(field(s, "owner")), `${id}: ${k}`);
    const days = (Date.now() - Date.parse(field(s, "checked"))) / 864e5;
    assert.ok(Number.isFinite(days), `${id}: checked`);
    if (days > 90) t.diagnostic(`WARNING ${id}: the owner's rules were last read ${Math.floor(days)} days ago; read ${field(s, "rules")} and update "checked"`);
  }
});

test("a scene that explains a service names a known one and its date, and does not promote", () => {
  const named = Object.entries(scenes).filter(([, s]) => field(s, "explains"));
  assert.ok(named.length, "no scene shows the notice, so nothing tests it");
  for (const [name, s] of named) {
    assert.ok(services[field(s, "explains")], name);
    assert.match(field(s, "as_of") ?? "", /^\d{4}-\d{2}-\d{2}$/, name);
    assert.notEqual(field(s, "purpose"), "promote", name);
  }
  for (const f of files.filter((f) => f.startsWith("_data/jca/films/") && field(read(f), "purpose") === "promote"))
    assert.deepEqual(named.map(([n]) => n).filter((n) => new RegExp(`scene: ${n}\\b`).test(read(f))), [], f);
});
