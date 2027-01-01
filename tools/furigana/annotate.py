"""Gắn furigana cho chuỗi trong đề thi thử (MeCab/UniDic qua fugashi + luật riêng cho số đếm).
Kết quả: furigana.js → window.NP_FURI = { cyrb53(chuỗi): "vịTrí,độDài,cáchĐọc,cấp;..." }
cấp: 5=N5 … 1=N1, 0 = ngoài JLPT / tên riêng (luôn hiện)."""
import json, re, sys, fugashi

D = json.load(open(sys.argv[1], encoding='utf-8')); OUT = sys.argv[2]
WORDS, KANJI, READS = D['words'], D['kanji'], D.get('reads', {})
tagger = fugashi.Tagger()

def cyrb53(s, seed=0):
    M = 0xFFFFFFFF
    def imul(a, b): return (a * b) & M
    h1, h2 = 0xdeadbeef ^ seed, 0x41c6ce57 ^ seed
    for ch in s.encode('utf-16-le').decode('utf-16-le'):
        for unit in ([ord(ch)] if ord(ch) < 0x10000 else [0xD800 + ((ord(ch) - 0x10000) >> 10), 0xDC00 + ((ord(ch) - 0x10000) & 0x3FF)]):
            h1 = imul(h1 ^ unit, 2654435761); h2 = imul(h2 ^ unit, 1597334677)
    h1 = imul(h1 ^ (h1 >> 16), 2246822507); h1 ^= imul(h2 ^ (h2 >> 13), 3266489909); h1 &= M
    h2 = imul(h2 ^ (h2 >> 16), 2246822507); h2 ^= imul(h1 ^ (h1 >> 13), 3266489909); h2 &= M
    n = 4294967296 * (2097151 & h2) + h1
    d = '0123456789abcdefghijklmnopqrstuvwxyz'; o = ''
    while True:
        o = d[n % 36] + o; n //= 36
        if not n: return o

is_kanji = lambda c: '㐀' <= c <= '鿿' or c in '々〆ヶ'
has_kanji = lambda s: any(is_kanji(c) for c in s)
hira = lambda s: ''.join(chr(ord(c) - 0x60) if 'ァ' <= c <= 'ヶ' else c for c in (s or ''))

# ---------- số + lượng từ ----------
KD = {'〇': 0, '零': 0, '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9}
NUMCH = set(KD) | set('十百千万') | set('0123456789０１２３４５６７８９,，.．')
def parse_num(s):
    s = s.translate(str.maketrans('０１２３４５６７８９，．', '0123456789,.')).replace(',', '')
    if s.isdigit(): return int(s)
    if re.fullmatch(r'\d+\.\d+', s): return None
    total, sec, cur = 0, 0, 0
    for c in s:
        if c in KD: cur = KD[c]
        elif c == '十': sec += (cur or 1) * 10; cur = 0
        elif c == '百': sec += (cur or 1) * 100; cur = 0
        elif c == '千': sec += (cur or 1) * 1000; cur = 0
        elif c == '万': total += (sec + cur or 1) * 10000; sec = cur = 0
        else: return None
    return total + sec + cur
D1 = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう']
def num_read(n):
    if n == 0: return 'ゼロ'
    o = ''
    if n >= 10000: o += num_read(n // 10000) + 'まん'; n %= 10000
    th = n // 1000; n %= 1000
    if th: o += {1: '', 3: 'さん', 8: 'はっ'}.get(th, D1[th]) + ('ぜん' if th == 3 else 'せん')
    h = n // 100; n %= 100
    if h: o += {1: 'ひゃく', 3: 'さんびゃく', 6: 'ろっぴゃく', 8: 'はっぴゃく'}.get(h, D1[h] + 'ひゃく')
    t = n // 10; n %= 10
    if t: o += ('' if t == 1 else D1[t]) + 'じゅう'
    if n: o += D1[n]
    return o
# lượng từ: (cách đọc thường, {chữ số cuối: cách đọc thay cho "số cuối + lượng từ"}, đọc khi đứng sau 何)
P_ = lambda a, b, c: {1: 'いっ' + a, 3: 'さん' + b, 6: 'ろっ' + a, 8: 'はっ' + a, 10: 'じゅっ' + a, 'nan': 'なん' + b, 0: c}
COUNTERS = {
  '本': ('ほん', P_('ぽん', 'ぼん', 'ほん')), '匹': ('ひき', P_('ぴき', 'びき', 'ひき')), '杯': ('はい', P_('ぱい', 'ばい', 'はい')),
  '分': ('ふん', {1: 'いっぷん', 3: 'さんぷん', 4: 'よんぷん', 6: 'ろっぷん', 8: 'はっぷん', 10: 'じゅっぷん', 'nan': 'なんぷん'}),
  '冊': ('さつ', {1: 'いっさつ', 8: 'はっさつ', 10: 'じゅっさつ'}), '歳': ('さい', {1: 'いっさい', 8: 'はっさい', 10: 'じゅっさい', 20: 'はたち'}),
  '才': ('さい', {1: 'いっさい', 8: 'はっさい', 10: 'じゅっさい'}), '回': ('かい', {1: 'いっかい', 6: 'ろっかい', 8: 'はっかい', 10: 'じゅっかい'}),
  '階': ('かい', {1: 'いっかい', 3: 'さんがい', 6: 'ろっかい', 8: 'はっかい', 10: 'じゅっかい', 'nan': 'なんがい'}),
  '個': ('こ', {1: 'いっこ', 6: 'ろっこ', 8: 'はっこ', 10: 'じゅっこ'}), '軒': ('けん', {1: 'いっけん', 3: 'さんげん', 6: 'ろっけん', 8: 'はっけん', 10: 'じゅっけん', 'nan': 'なんげん'}),
  '着': ('ちゃく', {1: 'いっちゃく', 8: 'はっちゃく', 10: 'じゅっちゃく'}), '足': ('そく', {1: 'いっそく', 3: 'さんぞく', 8: 'はっそく', 10: 'じゅっそく', 'nan': 'なんぞく'}),
  '週間': ('しゅうかん', {1: 'いっしゅうかん', 8: 'はっしゅうかん', 10: 'じゅっしゅうかん'}),
  '時間': ('じかん', {4: 'よじかん', 7: 'しちじかん', 9: 'くじかん'}), '時': ('じ', {4: 'よじ', 7: 'しちじ', 9: 'くじ'}),
  '時半': ('じはん', {4: 'よじはん', 7: 'しちじはん', 9: 'くじはん'}),
  '月': ('がつ', {4: 'しがつ', 7: 'しちがつ', 9: 'くがつ'}), 'か月': ('かげつ', {1: 'いっかげつ', 6: 'ろっかげつ', 8: 'はっかげつ', 10: 'じゅっかげつ'}),
  'ヶ月': ('かげつ', {1: 'いっかげつ', 6: 'ろっかげつ', 8: 'はっかげつ', 10: 'じゅっかげつ'}), 'カ月': ('かげつ', {1: 'いっかげつ', 6: 'ろっかげつ', 8: 'はっかげつ', 10: 'じゅっかげつ'}),
  '年': ('ねん', {4: 'よねん'}), '年間': ('ねんかん', {4: 'よねんかん'}), '円': ('えん', {4: 'よえん'}), '人': ('にん', {1: 'ひとり', 2: 'ふたり', 4: 'よにん'}),
  '枚': ('まい', {}), '台': ('だい', {}), '番': ('ばん', {}), '号': ('ごう', {}), '度': ('ど', {}), '点': ('てん', {}), '倍': ('ばい', {}),
  '曜': ('よう', {}), '番目': ('ばんめ', {}), '人目': ('にんめ', {}), '日間': ('にちかん', {}), '曜日': ('ようび', {}), 'キロ': ('', {}), 'メートル': ('', {}),
  '名': ('めい', {}), '件': ('けん', {1: 'いっけん', 8: 'はっけん', 10: 'じゅっけん'}), '泊': ('はく', {1: 'いっぱく', 3: 'さんぱく', 6: 'ろっぱく', 8: 'はっぱく', 10: 'じゅっぱく', 'nan': 'なんぱく'}),
  '日': ('にち', {1: 'いちにち', 2: 'ふつか', 3: 'みっか', 4: 'よっか', 5: 'いつか', 6: 'むいか', 7: 'なのか', 8: 'ようか', 9: 'ここのか', 10: 'とおか', 14: 'じゅうよっか', 20: 'はつか', 24: 'にじゅうよっか'}),
  'つ': ('', {1: 'ひと', 2: 'ふた', 3: 'みっ', 4: 'よっ', 5: 'いつ', 6: 'むっ', 7: 'なな', 8: 'やっ', 9: 'ここの', 10: 'とお', 'nan': 'いく'}),
}
WHOLE = {('日', 20), ('日', 14), ('日', 24), ('歳', 20)}  # đọc đặc biệt cho cả số
def counter_read(n, ctr, after_month=False):
    base, sp = COUNTERS[ctr]
    if ctr == '日':
        if after_month and n == 1: return 'ついたち'
        if n in sp and (n <= 10 or (ctr, n) in WHOLE): return sp[n]
        if n % 10 == 4 and n > 10: return num_read(n - 4) + 'よっか'
        return num_read(n) + 'にち'
    if (ctr, n) in WHOLE: return sp[n]
    if n < 10 or (n == 10):
        if n in sp: return sp[n]
        return num_read(n) + base
    last = n % 10
    if last and last in sp and ctr not in ('人',): return num_read(n - last) + sp[last]
    if ctr == '人' and last == 4: return num_read(n - 4) + 'よにん'
    if not last and n % 100 and 10 in sp: return num_read(n)[:-3] + sp[10]  # …じゅう → …じゅっ+
    return num_read(n) + base

def tokens(seg):
    out = []
    for w in tagger(seg):
        f = w.feature
        out.append({'s': w.surface, 'r': hira(getattr(f, 'kana', None) or ''), 'base': getattr(f, 'orthBase', None) or getattr(f, 'lemma', None) or w.surface,
                    'pos1': f.pos1, 'pos2': f.pos2, 'pos3': f.pos3, 'ws': w.white_space})
    return out

NUMRE = re.compile(r'^([0-9０-９〇零一二三四五六七八九十百千万]+|何)(.+)$')
def fixup(toks):
    out = []
    for t in toks:  # tách 三本 / 何人 / 一日 … thành số + lượng từ
        m = NUMRE.match(t['s'])
        if m and m.group(2) in COUNTERS and t['s'] not in ('一人', '二人') or (m and t['s'] in ('一日',)):
            out.append({**t, 's': m.group(1), 'r': '', 'base': m.group(1)}); out.append({**t, 's': m.group(2), 'r': '', 'base': m.group(2)})
        else: out.append(t)
    toks, out = out, []
    i = 0
    while i < len(toks):  # gộp token kanji liền nhau nếu thành từ có trong danh sách từ vựng (誕生+日 → 誕生日)
        done = False
        prev_num = bool(out) and all(c in NUMCH for c in out[-1]['s'])
        if has_kanji(toks[i]['s']) and not NUMRE.match(toks[i]['s']) and not prev_num and toks[i]['s'] not in COUNTERS:
            for L in (3, 2):
                grp = toks[i:i + L]
                if len(grp) == L and all(has_kanji(x['s']) for x in grp):
                    w = ''.join(x['s'] for x in grp)
                    if w in READS and w in WORDS:
                        out.append({**grp[0], 's': w, 'r': hira(READS[w]), 'base': w, 'pos2': '普通名詞'}); i += L; done = True; break
        if not done: out.append(toks[i]); i += 1
    toks, out = out, []
    for t in toks:  # 8,000 / 2.5 → một token số
        if out and t['s'] and all(c in '0123456789０１２３４５６７８９' for c in t['s']) and len(out) >= 2 and out[-1]['s'] in (',', '，', '.', '．') and all(c in '0123456789０１２３４５６７８９,，.．' for c in out[-2]['s']):
            sep = out.pop(); prev = out.pop(); out.append({**prev, 's': prev['s'] + sep['s'] + t['s']})
        else: out.append(t)
    return out

def word_level(t):
    if t['pos2'] == '固有名詞' and t.get('pos3') != '地名' and t['s'] not in WORDS: return 0  # tên người/tổ chức: luôn hiện
    hit = [WORDS[k] for k in (t['s'], t['base']) if k in WORDS]
    if hit: return max(hit)
    lv = 5
    for c in t['s']:
        if is_kanji(c): lv = min(lv, KANJI.get(c, 0))
    return lv

def align(s, r):
    """Tách ruby cho từng cụm kanji: 申し込み/もうしこみ → [(0,1,'もう'),(2,1,'こ')]"""
    parts = re.findall(r'[㐀-鿿々〆ヶ]+|[^㐀-鿿々〆ヶ]+', s)
    pat = ''.join('(.+?)' if has_kanji(p) else '(' + re.escape(hira(p)) + ')' for p in parts)
    m = re.fullmatch(pat, r)
    if not m:
        a, b = 0, len(s)  # cắt phần kana trùng ở hai đầu
        while a < b and not is_kanji(s[a]) and r and hira(s[a]) == r[0]: a += 1; r = r[1:]
        while b > a and not is_kanji(s[b - 1]) and r and hira(s[b - 1]) == r[-1]: b -= 1; r = r[:-1]
        return [(a, b - a, r)] if r else []
    out, pos = [], 0
    for p, g in zip(parts, m.groups()):
        if has_kanji(p): out.append((pos, len(p), g))
        pos += len(p)
    return out

PROTECT = re.compile(r'\[\[.+?\]\]|\{\d+\}|★|＿+|\n')
def annotate(text):
    res = []; pos = 0
    segs = []; last = 0
    for m in PROTECT.finditer(text):
        segs.append((last, text[last:m.start()])); last = m.end()
    segs.append((last, text[last:]))
    for off, seg in segs:
        if not has_kanji(seg): continue
        toks = fixup(tokens(seg)); i = 0; p = 0
        # vị trí từng token trong seg
        locs = []
        for t in toks:
            j = seg.find(t['s'], p); locs.append(j); p = j + len(t['s'])
        while i < len(toks):
            t = toks[i]; start = locs[i]
            # số (kanji/chữ số, có thể bị tách nhiều token) + lượng từ
            if all(c in NUMCH for c in t['s']) or t['s'] == '何':
                j = i; s = ''
                while j < len(toks) and (all(c in NUMCH for c in toks[j]['s']) or (j == i and toks[j]['s'] == '何')) and locs[j] == start + len(s):
                    s += toks[j]['s']; j += 1
                ctr = None; k = j; cs = ''
                if k < len(toks) and locs[k] == start + len(s):
                    for L in (2, 1):  # lượng từ có thể là 1–2 token (時+半, 週+間)
                        cand = ''.join(x['s'] for x in toks[k:k + L])
                        if cand in COUNTERS and k + L <= len(toks): ctr, cs, k = cand, cand, k + L; break
                    if not ctr:
                        if toks[k]['s'] in COUNTERS: ctr = cs = toks[k]['s']; k += 1
                after_month = i > 0 and toks[i - 1]['s'] == '月'
                if s == '何':
                    if ctr:
                        sp = COUNTERS[ctr][1]; rd = sp.get('nan', 'なん' + COUNTERS[ctr][0])
                        if ctr == 'つ': rd = 'いく'
                        span = s + (cs if ctr != 'つ' and has_kanji(cs) or ctr in ('時半',) else '')
                        if ctr == 'つ' or not has_kanji(cs): span, rd = s, ('いく' if ctr == 'つ' else 'なん')
                        res.append((off + start, len(span), rd, 5)); i = k; continue
                    res.append((off + start, 1, 'なに' if t['r'] in ('なに', '') else t['r'], 5)); i += 1; continue
                n = parse_num(s)
                if n is not None:
                    if ctr:
                        rd = counter_read(n, ctr, after_month)
                        if not has_kanji(cs) and ctr != 'つ':
                            if has_kanji(s): res.append((off + start, len(s), num_read(n), 5))
                        elif ctr == 'つ':
                            if has_kanji(s): res.append((off + start, len(s), rd, 5))
                        else:
                            res.append((off + start, len(s) + len(cs), rd, 5))
                        # 一日中 / 一年中 → じゅう
                        if k < len(toks) and toks[k]['s'] == '中' and ctr in ('日', '年', '週間', '時間') and locs[k] == start + len(s) + len(cs):
                            res.append((off + locs[k], 1, 'じゅう', 5)); k += 1
                        i = k; continue
                    if has_kanji(s): res.append((off + start, len(s), num_read(n), 5))
                    i = j; continue
            if has_kanji(t['s']) and t['r']:
                lv = word_level(t)
                for a, L, r in align(t['s'], t['r']):
                    res.append((off + start + a, L, r, lv))
            i += 1
    return res

FIX = {'私': 'わたし', '日本': 'にほん', '日本人': 'にほんじん', '日本語': 'にほんご'}  # UniDic đôi khi cho わたくし
# Sửa theo cụm (MeCab tách sai hoặc đọc sai theo ngữ cảnh): cụm → [(phần, cách đọc)]
PHR = {'番号札': [('番号札', 'ばんごうふだ')], '一通': [('一通', 'いっつう')], '小麦粉': [('小麦粉', 'こむぎこ')], '世帯主': [('世帯主', 'せたいぬし')],
       '船便': [('船便', 'ふなびん')], '三日分出': [('三日分', 'みっかぶん'), ('出', 'だ')], '十分以内': [('十分', 'じゅっぷん')], '十分ほど': [('十分', 'じゅっぷん')],
       '日本語': [('日本語', 'にほんご')], '保険証': [('保険証', 'ほけんしょう')], '何か': [('何', 'なに')], '何が': [('何', 'なに')], '何を': [('何', 'なに')], '何も': [('何', 'なに')], '何か月': [('何か月', 'なんかげつ')]}
def phrase_fix(s, a):
    for key, parts in PHR.items():
        st = s.find(key)
        while st >= 0:
            for sub, rd in parts:
                p = st + key.index(sub); e = p + len(sub)
                hit = [x for x in a if x[0] < e and x[0] + x[1] > p]
                if hit and (hit[0][0] < p or hit[-1][0] + hit[-1][1] > e): continue  # token tràn ra ngoài cụm → bỏ qua
                lv = min([x[3] for x in hit], default=0)
                a = [x for x in a if x not in hit] + [(p, len(sub), rd, lv)]
            st = s.find(key, st + 1)
    return sorted(a)

PHR.update({'何時ごろ': [('何時', 'なんじ')], '重そう': [('重', 'おも')], '国へ': [('国', 'くに')], '国に': [('国', 'くに')], '国で': [('国', 'くに')],
            '国から': [('国', 'くに')], '国の': [('国', 'くに')]})
# Sửa theo vị trí (regex): ngày trong tuần viết kana (月よう日), viết tắt trong bảng giờ (火・金, 月～金), lựa chọn rời (1 本 2 …)
DAY = {'月': 'げつ', '火': 'か', '水': 'すい', '木': 'もく', '金': 'きん', '土': 'ど', '日': 'にち'}
def ctx_fix(s, a):
    rep = {}
    for m in re.finditer(r'([月火水木金土日])よう(日)', s):
        rep[m.start(1)] = DAY[m.group(1)]; rep[m.start(2)] = 'び'
    for m in re.finditer(r'[月火水木金土日]', s):
        i = m.start(); pv = s[i - 1] if i else ''; nx = s[i + 1] if i + 1 < len(s) else ''
        if pv and (pv in NUMCH or is_kanji(pv)): continue  # 1月・2月, 毎日～ → không phải thứ
        if (nx and nx in '・～') or (pv and pv in '・～―') or (pv == '　' and nx in ('　', '')):
            rep.setdefault(i, DAY[m.group()])
    for m in re.finditer(r'(?:^|[　 ])[1-4][ 　]([上本人])(?=[ 　…]|$)', s):
        rep[m.end(1) - 1] = {'上': 'うえ', '本': 'ほん', '人': 'ひと'}[m.group(1)]
    for m in re.finditer(r'今(?=[ 　、])', s): rep.setdefault(m.start(), 'いま')
    if not rep: return a
    out = []
    for x in a:
        o, L, r, lv = x
        if L == 1 and o in rep: out.append((o, 1, rep.pop(o), lv))
        elif any(o <= p < o + L for p in rep) and all(is_kanji(c) for c in s[o:o + L]) and all(p in rep for p in range(o, o + L)):
            out += [(p, 1, rep.pop(p), lv) for p in range(o, o + L)]
        else: out.append(x)
    return sorted(out)

out = {}
for s in D['strings']:
    a = annotate(s)
    a = [(o, L, FIX.get(s[o:o + L], r), lv) for o, L, r, lv in a]
    a = phrase_fix(s, a)
    a = ctx_fix(s, a)
    if a: out[cyrb53(s)] = ';'.join(f'{o},{L},{r},{lv}' for o, L, r, lv in a)
with open(OUT, 'w', encoding='utf-8') as f:
    f.write('/* Furigana cho đề thi thử — tạo bằng tools/furigana (MeCab/UniDic). Không sửa tay. */\nwindow.NP_FURI=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('annotated', len(out), 'of', len(D['strings']))
if len(sys.argv) > 3:
    for s in D['strings'][:int(sys.argv[3])]:
        a = annotate(s); o = ''; p = 0
        for st, L, r, lv in sorted(a):
            o += s[p:st] + s[st:st + L] + '(' + r + ':' + str(lv) + ')'; p = st + L
        print(o + s[p:])
