"""Check every MP3 against its exact local script, phase sequence and decoded signal."""
from array import array
import json
import math
from pathlib import Path
from subprocess import check_output

ROOT = Path(__file__).resolve().parents[2]
SITE = ROOT / 'site_guided'
scripts = json.loads((SITE / 'tools/guided_scripts.json').read_text())
subtitles = json.loads((SITE / 'data/subtitles.js').read_text().split('window.XraySubtitles = ', 1)[1].strip().removesuffix(';'))
assert scripts['exams'].keys() == subtitles.keys()
clips, cues, total, levels = set(), 0, 0, []
for exam, topics in scripts['exams'].items():
    assert [t['id'] for t in topics] == list(subtitles[exam]), exam
    sec = 0
    for topic in topics:
        name = topic['id']
        meta = subtitles[exam][name]
        assert meta['voice'] == 'zh-TW-HsiaoChenNeural'
        assert meta['audio'] == f'audio/{exam}/{name}.mp3'
        path = SITE / meta['audio']
        assert path not in clips
        clips.add(path)
        samples = array('h', check_output(['ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-i', str(path),
            '-ar','8000','-ac','1','-f','s16le','pipe:1']))
        assert abs(len(samples)/8000-meta['duration']) < .1, name
        assert list(dict.fromkeys(c['phase'] for c in meta['cues'])) == ['bad','fix','pass']
        assert [{'phase':c['phase'],'text':c['text']} for c in meta['cues']] == topic['cues'], name
        last = 0
        for cue in meta['cues']:
            a,b = cue['start'],cue['end']
            assert last < a < b < meta['duration'] and cue['text'].strip(), name
            pcm = samples[round(a*8000):round(b*8000)]
            level = 10*math.log10(max(1,sum(i*i for i in pcm))/len(pcm)/(32768**2))
            assert -42 < level < -4, (name,level)
            levels.append(level)
            last = b
            cues += 1
        sec += meta['duration']
    total += sec
    print(exam, len(topics), 'chapters,', round(sec,3),'s')
assert clips == set((SITE/'audio').glob('*/*.mp3')), 'Unreferenced or missing audio'
print(f'{len(clips)} unique decodable MP3s, {cues} timed non-silent lines, {total:.3f} s. Cue RMS {min(levels):.1f} … {max(levels):.1f} dBFS.')
