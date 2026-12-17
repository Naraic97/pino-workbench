// Writes a plain list of the node kinds in Pino's sandbox: what each takes, gives and can be set to.
// usage: node scripts/node_list.mjs <engine.js>
import fs from "node:fs";
import { pathToFileURL } from "node:url";
const m = await import(pathToFileURL(process.argv[2]).href);
const list = Object.values(m.NODES).map(n => ({
  kind: n.kind, label: n.label, family: n.family, does: n.does,
  takes: Object.fromEntries(Object.entries(n.takes || {}).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])),
  gives: n.gives || {},
  set: Object.fromEntries(Object.entries(n.set || {}).map(([k, v]) => [k, v.options ? { options: v.options, start: v.start } : { kind: v.kind, start: v.start, least: v.least, most: v.most }])),
}));
fs.writeFileSync("recipes/nodes.json", JSON.stringify({ written: new Date().toISOString(), types: m.TYPES, nodes: list }, null, 1));
console.log(list.length, "node kinds listed");
