"""Check or rebuild the offline bone meshes from the local BodyParts3D archive.

python3 -B tools/bundle_bones.py                check every bundle
python3 -B tools/bundle_bones.py knee foot      check the named bundles
python3 -B tools/bundle_bones.py --write knee   rebuild the named bundles

Nothing is written without --write and a name. To add a body part, add one entry to BUNDLES.
"""
import argparse
import base64
import csv
import functools
import json
import struct
import zipfile
from pathlib import Path

# The outer folder, which holds site_guided/ and archive/.
ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / 'site_guided/data'
SOURCE = ROOT / 'archive/2026-12-20_cleanup/characters/patient/skeleton3d/source'
ATTRIBUTION = 'BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International'

SIDES = ('right ', 'left ')
ORDINALS = ('first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth').split()
CARPALS = 'scaphoid lunate triquetral pisiform trapezium trapezoid capitate hamate'.split()
METACARPALS = [n + ' metacarpal bone' for n in ORDINALS[:5]]


def one_side(side, names):
    """One mesh per kind, with the kind named after the bone."""
    return {name: [f'{side} {name}'] for name in names}


def both(names):
    return [side + name for name in names for side in SIDES]


def hand():
    parts = one_side('left', CARPALS + METACARPALS)
    for digit, finger in enumerate(('thumb', 'index finger', 'middle finger', 'ring finger', 'little finger'), 1):
        for level in ('proximal', 'middle', 'distal') if digit > 1 else ('proximal', 'distal'):
            parts[f'{level}{digit}'] = [f'{level} phalanx of left {finger}']
    return parts


def foot():
    parts = one_side('right', ('talus', 'calcaneus', 'medial cuneiform bone', 'intermediate cuneiform bone',
                               'lateral cuneiform bone', 'cuboid bone'))
    parts['navicular'] = ['navicular bone of right foot']
    for index, ordinal in enumerate(ORDINALS[:5], 1):
        parts[f'metatarsal{index}'] = [f'right {ordinal} metatarsal bone']
    for index, toe in enumerate(('big', 'second', 'third', 'fourth', 'little'), 1):
        for level in ('proximal', 'middle', 'distal') if index > 1 else ('proximal', 'distal'):
            parts[f'toe{index}-{level}'] = [f'{level} phalanx of right {toe} toe']
    return parts


KNEE = ('femur', 'tibia', 'fibula', 'patella')
WRIST = ['radius', 'ulna', *CARPALS, *METACARPALS]
PELVIS = both(['hip bone']) + ['sacrum']
LUMBAR = [n + ' lumbar vertebra' for n in ORDINALS[:5]]
THORACIC = [n + ' thoracic vertebra' for n in ORDINALS]

# Name on the command line: (output file, prefix in XRAY_DATA, mesh count, {kind: BodyParts3D names}).
# The order of kinds and names is part of the file format, so do not sort them.
BUNDLES = {
    'abdomen': ('abdominal_anatomy.js', 'abdominal', 38, {
        'kidney': both(['kidney']),
        'ureter': both(['ureter']),
        'bladder': ['urinary bladder'],
        'pelvis': PELVIS,
        'lumbar': LUMBAR,
        'thorax': THORACIC[7:],
        'ribs': both(n + ' rib' for n in ORDINALS[7:]),
        'diaphragm': ['diaphragm'],
        'stomach': ['stomach', 'duodenum'],
        'bowel': ['cecum', 'ascending colon', 'transverse colon', 'descending colon', 'rectum'],
        'psoas': both(['psoas major']),
    }),
    'ankle': ('ankle_anatomy.js', 'ankle', 4, one_side('right', ('tibia', 'fibula', 'talus', 'calcaneus'))),
    'elbow': ('elbow_anatomy.js', 'elbow', 3, one_side('left', ('humerus', 'radius', 'ulna'))),
    # "other" is the opposite leg in the lateral femur lesson. leg-model.js uses these kinds.
    'femur': ('femur_anatomy.js', 'femur', 9, {
        'hip': ['left hip bone'],
        **one_side('left', ('femur', 'patella', 'tibia', 'fibula')),
        'other': ['right femur', 'right patella', 'right tibia', 'right fibula'],
    }),
    'foot': ('foot_anatomy.js', 'foot', 26, foot()),
    'forearm': ('forearm_anatomy.js', 'forearm', 16, one_side('right', ['humerus', *WRIST])),
    'hand': ('hand_anatomy.js', 'hand', 27, hand()),
    'humerus': ('humerus_anatomy.js', 'humerus', 5,
                one_side('right', ('humerus', 'radius', 'ulna', 'scapula', 'clavicle'))),
    'knee': ('knee_anatomy.js', 'knee', 4, one_side('right', KNEE)),
    'leg': ('leg_anatomy.js', 'leg', 6,
            one_side('right', ('femur', 'patella', 'tibia', 'fibula', 'talus', 'calcaneus'))),
    'lspine': ('lspine_anatomy.js', 'lspine', 16, {
        'thorax': THORACIC[10:], 'lumbar': LUMBAR, 'pelvis': PELVIS,
        **{bone: both([bone]) for bone in ('femur', 'tibia', 'fibula')},
    }),
    'right_wrist': ('rightWrist_anatomy.js', 'rightWrist', 15, one_side('right', WRIST)),
    'shoulder': ('shoulder_anatomy.js', 'shoulder', 3, one_side('right', ('humerus', 'scapula', 'clavicle'))),
    # What the soft tissue neck lessons add below the skull. skull-neck.js uses these kinds.
    # The hyoid is listed twice with the same shape, so one file is named.
    'neck': ('neck_anatomy.js', 'neck', 13, {
        'spine': ['atlas', 'axis', *(n + ' cervical vertebra' for n in ORDINALS[2:7]), 'first thoracic vertebra'],
        'hyoid': ['hyoid bone@FJ3201'],
        'trachea': ['trachea'],
        'chest': ['manubrium', *both(['clavicle'])],
    }),
    # Kinds are the colour groups used by skull-model.js.
    'skull': ('skull_anatomy.js', 'skull', 15, {
        'vault': ['frontal bone', 'right parietal bone', 'left parietal bone', 'occipital bone'],
        'temporal': ['right temporal bone', 'left temporal bone'],
        'sphenoid': ['sphenoid bone', 'ethmoid'],
        'face': ['right zygomatic bone', 'left zygomatic bone', 'right maxilla', 'left maxilla',
                 'right nasal bone', 'left nasal bone'],
        'mandible': ['mandible'],
    }),
    'standing_knee': ('standing_left.js', 'standingLeft', 4, one_side('left', KNEE)),
    # What the oblique rib lessons add to the thoracic bones.
    'sternum': ('sternum_anatomy.js', 'sternum', 18, {
        'sternum': ['manubrium', 'body of sternum', 'xiphoid process'],
        'cartilage': both(n + ' costal cartilage' for n in ORDINALS[:7]),
        'diaphragm': ['diaphragm'],
    }),
    'tspine': ('tspine_anatomy.js', 'tspine', 38, {
        'spine': ['seventh cervical vertebra', *THORACIC, 'first lumbar vertebra'],
        'ribs': both(n + ' rib' for n in ORDINALS),
    }),
    'wrist': ('wrist_anatomy.js', 'wrist', 15, one_side('left', WRIST)),
}


@functools.cache
def rows():
    with (SOURCE / 'partof_element_parts.txt').open(encoding='utf8') as stream:
        return list(csv.DictReader(stream, delimiter='\t'))


@functools.cache
def mesh(name):
    # Require a unique mesh, never the first entry under a compound FMA concept.
    # "name@file" picks one file when the concept lists several.
    name, _, wanted = name.partition('@')
    entry, = [r for r in rows() if r['name'] == name and wanted in ('', r['element file id'])]
    file_id = entry['element file id']
    with zipfile.ZipFile(SOURCE / 'partof_BP3D_4.0_obj_99.zip') as archive:
        obj = archive.read(f'partof_BP3D_4.0_obj_99/{file_id}.obj')
    xyz, indices = [], []
    for line in obj.splitlines():
        if line.startswith(b'v '):
            xyz.extend(round(float(v) * 10) for v in line.split()[1:])
        elif line.startswith(b'f '):
            face = [int(v.split(b'/')[0]) - 1 for v in line.split()[1:]]
            assert len(face) == 3
            indices.extend(face)
    assert xyz and indices and len(xyz) % 3 == 0
    assert 0 <= min(indices) and max(indices) < len(xyz) // 3 < 65536
    return file_id, xyz, indices


def pack(parts, prefix):
    items, data = [], bytearray()
    for kind, names in parts.items():
        for name in names:
            file_id, xyz, indices = mesh(name)
            if kind == 'kidney' or prefix == 'knee':
                assert all((x > 0) == name.startswith('left') for x in xyz[::3])
            items.append([name.partition('@')[0], kind, len(xyz), len(indices), file_id])
            data.extend(struct.pack('<%dh' % len(xyz), *xyz))
            data.extend(struct.pack('<%dH' % len(indices), *indices))
    payload = (f'// {ATTRIBUTION}.\n'
               '// Selected OBJ surfaces, 0.1 mm int16 xyz and uint16 indices in little endian.\n'
               'window.XRAY_DATA = window.XRAY_DATA || {};\n'
               f'window.XRAY_DATA.{prefix}Parts = ' + json.dumps(items, indent=1) + ';\n'
               f'window.XRAY_DATA.{prefix}Anatomy = "' + base64.b64encode(data).decode() + '";\n').encode()
    assert len(payload) < 5000000
    return payload, len(items)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('names', nargs='*', metavar='name', help=', '.join(BUNDLES))
    parser.add_argument('--write', action='store_true', help='rebuild the named bundles instead of checking them')
    args = parser.parse_args()
    unknown = [n for n in args.names if n not in BUNDLES]
    if unknown:
        parser.error(f'unknown bundle: {", ".join(unknown)}. Choose from: {", ".join(BUNDLES)}')
    if args.write and not args.names:
        parser.error('--write needs at least one name')
    stale = []
    for name in args.names or BUNDLES:
        file, prefix, expected, parts = BUNDLES[name]
        payload, count = pack(parts, prefix)
        assert count == expected, f'{name}: {count} meshes, expected {expected}'
        target = DATA / file
        if args.write:
            target.write_bytes(payload)
            state = 'written'
        elif target.exists() and target.read_bytes() == payload:
            state = 'verified'
        else:
            state = 'DIFFERENT'
            stale.append(name)
        print(f'{name}: {count} meshes, {len(payload)} bytes, {state}')
    if stale:
        raise SystemExit('Differs from the archive: ' + ', '.join(stale))


if __name__ == '__main__':
    main()
