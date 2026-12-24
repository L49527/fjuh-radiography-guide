"""Pack the simplified liver for the lateral decubitus lesson. The other parts come from abdominal_anatomy.js."""
import argparse
import base64
import json
import struct
import zipfile
from bundle_bones import ATTRIBUTION, ROOT, SOURCE

OUTPUT = ROOT / 'site_guided/data/liver_anatomy.js'
# The eight hepatic segments. The liver has no single mesh in the archive.
SEGMENTS = ['FJ2816', 'FJ2818', 'FJ2819', 'FJ2820', 'FJ2821', 'FJ2822', 'FJ2823', 'FJ2824']
CELL = 3  # mm


def build():
    items, data, box, vertices, triangles = [], bytearray(), [], 0, 0
    with zipfile.ZipFile(SOURCE / 'partof_BP3D_4.0_obj_99.zip') as archive:
        for file_id in SEGMENTS:
            # Each segment keeps its own vertices, so shading stays clean along the shared walls.
            cells, faces, points, local = {}, set(), [], []
            for line in archive.read('partof_BP3D_4.0_obj_99/' + file_id + '.obj').splitlines():
                if line.startswith(b'v '):
                    p = tuple(map(float, line.split()[1:]))
                    cell = cells.setdefault(tuple(round(v / CELL) for v in p), [len(cells), []])
                    cell[1].append(p)
                    points.append(cell[0])
                elif line.startswith(b'f '):
                    local.append([points[int(v.split(b'/')[0]) - 1] for v in line.split()[1:]])
            faces.update(tuple(f) for f in local if len(set(f)) == 3)
            xyz = [round(sum(p[k] for p in ps) / len(ps) * 10) for _, ps in cells.values() for k in range(3)]
            flat = [i for f in sorted(faces) for i in f]
            assert len(cells) < 65536
            items.append(['liver ' + file_id, 'liver', len(xyz), len(flat)])
            data += struct.pack('<%dh' % len(xyz), *xyz) + struct.pack('<%dH' % len(flat), *flat)
            box += [(min(xyz[k::3]) / 10, max(xyz[k::3]) / 10) for k in range(3)]
            vertices, triangles = vertices + len(cells), triangles + len(flat) // 3
    text = (f'// {ATTRIBUTION}.\n// Eight liver segments ({", ".join(SEGMENTS)}) simplified to a {CELL} mm grid.\n'
            'window.XRAY_DATA = window.XRAY_DATA || {};\n'
            'window.XRAY_DATA.liverParts = ' + json.dumps(items) + ';\n'
            'window.XRAY_DATA.liverAnatomy = "' + base64.b64encode(data).decode() + '";\n')
    return text.encode(), vertices, triangles, [(min(b[0] for b in box[k::3]), max(b[1] for b in box[k::3])) for k in range(3)]


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--check', action='store_true')
args = parser.parse_args()
payload, vertices, triangles, box = build()
if args.check:
    assert OUTPUT.read_bytes() == payload, 'Rebuild liver_anatomy.js from the BP3D archive'
else:
    OUTPUT.write_bytes(payload)
print(vertices, 'vertices,', triangles, 'triangles,', len(payload), 'bytes', box, 'verified' if args.check else 'written')
