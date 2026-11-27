import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { unzipSync } from "fflate";
import { parseHuanucoCords, summarizeHuanucoCords } from "../src/huanuco.ts";

const directory = "public/recursos";
const sha256 = bytes => createHash("sha256").update(bytes).digest("hex");

test("the model reference keeps all 28 entries and does not normalize away the subtotal discrepancy", async () => {
  const csv = await readFile(`${directory}/huanuco-QU10001.csv`, "utf8");
  const [head, ...rows] = csv.trim().split("\n");
  assert.equal(head, "cuerda,color_ascher,valor,tramo_comparado");
  assert.equal(rows.length, 28);
  const cords = rows.map(row => row.split(","));
  assert.equal(new Set(cords.map(([id]) => id)).size, 28);
  assert.deepEqual(cords.find(([id]) => id === "8"), ["8", "AB", "60", "local"]);
  assert.deepEqual(cords.filter(([, , , block]) => block === "fuera_del_resumen").map(([id]) => id), ["3.1", "4.1", "22", "23", "24"]);
  for (const [block, expected] of [["estatal", 2000], ["local", 1880]]) {
    assert.equal(cords.filter(row => row[3] === block).reduce((sum, row) => sum + Number(row[2]), 0), expected);
  }
  assert.deepEqual(summarizeHuanucoCords(parseHuanucoCords(csv)), [
    { parts: [800, 700, 500], total: 2000 },
    { parts: [800, 580, 500], total: 1880 },
  ]);
});

test("dataset ZIPs fit Cloudflare Pages and preserve the original files and license", async () => {
  const readme = await readFile(`${directory}/LEEME.txt`);
  const license = await readFile(`${directory}/LICENSE-OKR.txt`);
  assert.equal(sha256(readme), "eeb11c1d8d5a133325dcc0e31232e6d56bb53bda366eca4e062e4280bcf0b8a3");
  assert.equal(sha256(license), "d1e4a9e519df4207010368c0c0cb5ff3e7b71901a4979c73dd452370397a2d8a");
  for (const [format, expectedHash] of [
    ["csv", "5b01b1a215c1461ac11863fb84028e6ca8e50ee46fd79c617be1caaab9ac6744"],
    ["sqlite", "d4bd55e2b070883e100d77360e2f617b40d9f9980c309a9ad2e99394f67fc15e"],
  ]) {
    const bytes = await readFile(`${directory}/quipus_hackathon_${format}.zip`);
    assert.ok(bytes.length < 25 * 1024 * 1024);
    const entries = unzipSync(bytes);
    const dataset = `quipus_hackathon.${format}`;
    assert.deepEqual(Object.keys(entries).sort(), ["LEEME.txt", "LICENSE-OKR.txt", dataset]);
    assert.equal(sha256(entries[dataset]), expectedHash);
    assert.deepEqual(Buffer.from(entries["LEEME.txt"]), readme);
    assert.deepEqual(Buffer.from(entries["LICENSE-OKR.txt"]), license);
  }
});
