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

// Sites add explains to scenes of their own. test/small.mjs builds such scenes and checks the notice and the refusals.
test("the kit's own scenes name no service", () => {
  for (const [name, s] of Object.entries(scenes)) for (const k of ["explains", "as_of"]) assert.equal(field(s, k), undefined, `${name}: ${k}`);
});
