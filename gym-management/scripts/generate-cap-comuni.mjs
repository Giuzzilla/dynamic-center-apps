import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const comuni = createRequire(import.meta.url)('comuni-json/comuni.json');

const archive = join(tmpdir(), 'geonames-IT.zip');
execSync(
  `curl -sL -o ${archive} https://download.geonames.org/export/zip/IT.zip`,
);
const geonames = execSync(`unzip -p ${archive} IT.txt`, {
  encoding: 'utf8',
  maxBuffer: 64 * 1024 * 1024,
})
  .split('\n')
  .filter(Boolean)
  .map((line) => line.split('\t'))
  .map((fields) => ({
    cap: fields[1],
    name: fields[2],
    lat: Number(fields[9]),
    lng: Number(fields[10]),
  }));

const normalize = (text) =>
  text
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z]/g, '');

const byCapAndName = new Map();
const byName = new Map();
const byCapOnly = new Map();
for (const { cap, name, lat, lng } of geonames) {
  byCapAndName.set(`${cap}|${normalize(name)}`, [lat, lng]);
  byName.set(normalize(name), [lat, lng]);
  byCapOnly.set(cap, [...(byCapOnly.get(cap) ?? []), [lat, lng]]);
}

const centroid = (points) =>
  points?.length
    ? [0, 1].map(
        (axis) =>
          points.reduce((sum, point) => sum + point[axis], 0) / points.length,
      )
    : null;

const round = (value) => Math.round(value * 10000) / 10000;

const byCap = {};
const missing = [];
const add = (cap, nome, sigla) => {
  const label = `${nome} (${sigla})`;
  byCap[cap] ??= [];
  if (byCap[cap].some(([existing]) => existing === label)) return;

  const position =
    byCapAndName.get(`${cap}|${normalize(nome)}`) ??
    byName.get(normalize(nome)) ??
    centroid(byCapOnly.get(cap));
  if (!position) missing.push(`${cap} ${label}`);

  byCap[cap].push(position ? [label, ...position.map(round)] : [label]);
};

for (const { nome, sigla, cap } of comuni) {
  for (const code of cap) add(code, nome, sigla);
}

for (const { nome, sigla, cap } of comuni) {
  if (cap.length < 2) continue;
  const generic = `${cap[0].slice(0, 3)}00`;
  if (!byCap[generic]) add(generic, nome, sigla);
}

const sorted = Object.fromEntries(
  Object.keys(byCap)
    .toSorted()
    .map((cap) => [cap, byCap[cap]]),
);

const attribution = JSON.stringify(
  'Coordinates from GeoNames (https://www.geonames.org), CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/), modified',
);

writeFileSync(
  new URL('../src/data/cap-comuni.json', import.meta.url),
  `{"_attribution":${attribution},${JSON.stringify(sorted).slice(1)}\n`,
);

console.warn(
  `${Object.keys(sorted).length} CAP, ${missing.length} comuni without coordinates`,
);
if (missing.length > 0) console.warn(missing.slice(0, 20).join('\n'));
