"""Chuyển file từ vựng/câu lẻ (khóa "w") vào audio/w/ và ghi audio/w/index.js (window.NP_AUDIO_W)."""
import json, os, sys
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'audio')
L = json.load(open(sys.argv[1], encoding='utf-8')); os.makedirs(os.path.join(root, 'w'), exist_ok=True)
for g, t, h, c in L:
    src, dst = os.path.join(root, h + '.mp3'), os.path.join(root, 'w', h + '.mp3')
    if os.path.exists(src): os.replace(src, dst)
hs = sorted(f[:-4] for f in os.listdir(os.path.join(root, 'w')) if f.endswith('.mp3'))
open(os.path.join(root, 'w', 'index.js'), 'w').write('window.NP_AUDIO_W="%s";\n' % ' '.join(hs))
print('w clips', len(hs))
