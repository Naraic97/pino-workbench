// Runs a sandbox recipe (a node graph) on Pino's real engine and writes what happened.
// usage: node scripts/check_recipe.mjs <engine.js> <recipe.graph.json>
import vm from "node:vm";
import fs from "node:fs";
import { pathToFileURL } from "node:url";
const [engine, file] = process.argv.slice(2);
const out = file.replace(/\.graph\.json$/, ".result.json");
let result;
try {
  const m = await import(pathToFileURL(engine).href);
  const graph = JSON.parse(fs.readFileSync(file, "utf8"));
  const ask = async (kind, v) => {
    if (kind !== "own_code") return null;
    try {
      const value = vm.runInNewContext("(function(){" + v.source + "\n})()", {}, { timeout: 1600 });
      const s = JSON.stringify(value);
      if (s && s.length > 60000) return { error: "too big" };
      return { value };
    } catch (e) { return { error: String(e.message || e) }; }
  };
  const r = await m.run(graph, { ask });
  result = {
    ok: r.problems.length === 0,
    problems: r.problems,
    ran: r.lit.map(x => x.node + ":" + x.state),
    shows: r.show.map(s => Object.keys(s).filter(k => s[k] != null)),
    kinds: Object.keys(m.NODES || {}),
  };
} catch (e) {
  result = { ok: false, problems: [{ says: "couldn't run: " + (e.message || e) }] };
}
result.checked = new Date().toISOString();
fs.writeFileSync(out, JSON.stringify(result, null, 1));
console.log(file, result.ok ? "works" : "PROBLEMS", JSON.stringify(result.problems));
