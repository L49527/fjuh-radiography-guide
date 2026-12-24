// Optional macOS build step. Input files are the individually selected case
// downloads. Never fetch cases, infer a view from a filename or crop a marker.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const assets = path.resolve(__dirname, '../assets');
const jobs = [
  ['10859211', 'normal-abdominal-x-ray.jpeg', 'kub_film.jpg', '461f42b1583fa00b9f09393c475628c10ce3c6cecdc6f640ba7dae017bec5233'],
  ['33606371', 'normal-lordotic-chest-radiograph.jpeg', 'chest_ap_lordotic_film.jpg', 'ae177d68bb0370877c21caf7e437735315869b7625203fab2bcc6f4780b5a8e9'],
  ['1970782', 'differences-in-pa-versus-ap-projection-on-a-chest-radiograph.jpeg', 'chest_supine_film.jpg', '801bcdeb54e7813640c2e01459b95b4b146b4c22f49ecb32414a24a7404e5abd'],
  ['1970789', 'differences-in-pa-versus-ap-projection-on-a-chest-radiograph (1).jpeg', 'chest_supine_pair_pa.jpg', '69d333800d42023f347b8a7ad3e2f8b09999e61496916c7767d77dc1dbe184c3'],
  ['17225056', 'normal-abdominal-radiograph.png', 'abdomen_pa_erect_film.png', '1d522d0940cb8e3907ff71bd3d29ff3a63e39eec46c131f2933003d0788808d2'],
  ['17225058', 'normal-abdominal-radiograph (1).png', 'abdomen_pa_erect_pair_supine.png', '5023f59730f937452f5a23913af95437ba015bc6fab1eba30a0b226a74a728b1'],
];
assert(process.argv[2], 'Provide the directory of the six original Radiopaedia downloads. See LICENSES.md.');
const digest = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
for (const [id, name, , hash] of jobs) {
  assert.equal(digest(path.resolve(process.argv[2], name)), hash, 'Unexpected source for image ' + id);
}
for (const [id, name, dest] of jobs) {
  const out = path.join(assets, dest);
  const options = dest.endsWith('.jpg') ? ['-s', 'formatOptions', '94'] : [];
  execFileSync('/usr/bin/sips', ['-Z', '1200', ...options, path.resolve(process.argv[2], name), '--out', out]);
  console.log(id, dest, fs.statSync(out).size, digest(out));
}
