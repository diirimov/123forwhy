#!/usr/bin/env python3
"""Build archive/ from the episode branches (read-only on those branches).

For every episode branch it copies into archive/episodes/<slug>/ (original paths kept):
  * every text/source file (all versions: js, py, sh, md, json, html, css, csv, txt, svg, ...)
  * every small binary (< 2 MB, not mp4/mp3/flac): fonts, textures, narration, PNG/JPG sheets, data
  * the approved masters and user-supplied recordings listed in APPROVED / USER_SUPPLIED
Everything else (final MP4s, stems, alternate mixes, FLACs) is recorded in archive/ASSET_INDEX.tsv
with branch, path, git blob sha and size, so tools/fetch_asset.sh can restore it bit-exactly.

Usage:  git fetch --all && python3 tools/maintenance/build_archive.py
        python3 tools/maintenance/build_archive.py --only <slug>   # refresh one episode, keep the others' records
Re-running is idempotent. It never writes to any branch other than the working tree.

Episodes made from `production` (since 2026-12-06) carry the whole production system on their branch; for them the
EPISODES entry has a 4th field, the folder to archive (`episodes/<slug>/`), and only that folder is read.
"""
import os, subprocess, sys, json, hashlib

ROOT = subprocess.check_output(['git', 'rev-parse', '--show-toplevel'], text=True).strip()
ARCH = os.path.join(ROOT, 'archive')

EPISODES = [  # slug, branch, title[, path prefix for branches made from production]
 ('dancing_plague_1518',  'epic-darwin-hshpai',                  'The Dancing Plague of 1518 (benchmark)'),
 ('possessed_nuns_1632',  'possessed-nuns-soundtrack-gvnd6w',    'The Possessed Nuns, 1632'),
 ('vampire_epidemic_1732','ecstatic-planck-owitsf',              'The Vampire Epidemic, 1732'),
 ('dead_queens_dance_1863','dead-queens-dance-music-t7449q',     "The Dead Queen's Dance, Madagascar 1863"),
 ('kuru_laughing_death',  'elegant-hopper-5ynx8d',               'Kuru: The Laughing Death'),
 ('yellow_fever_1793',    'practical-hypatia-ejtk4v',            'Yellow Fever 1793'),
 ('english_sweat_1528',   'determined-gates-470nj5',             'The English Sweat'),
 ('forgotten_religions',  'beautiful-galileo-n0s3b9',            'Forgotten Religions (Cybele, Mithras, Mani)'),
 ('pied_piper_1284',      'follow-piper-medieval-dance-wts8g1',  'The Pied Piper of Hamelin'),
 ('danse_macabre',        'danse-macabre-soundtrack-27blrj',     'Danse Macabre'),
 ('brazen_bull',          'brazen-bull-soundtrack-iti4iq',       'The Brazen Bull'),
 ('weirdest_jobs',        'weirdest-jobs-tiktok-music-ge7u9o',   '3 Weirdest Jobs in History'),
 ('scariest_diseases',    'funny-euler-j4pqk3',                  '3 Scariest Diseases of the Middle Ages'),
 ('medieval_medicine',    'tender-dirac-c5xgik',                 'Medieval Medicine'),
 ('dark_christmas_legends','christmas-dance-anthem-7le5k4',      '3 Dark Christmas Legends'),
 ('stockholm_syndrome_1973','practical-bohr-emimkx',             'Stockholm Syndrome, 1973', 'episodes/stockholm_syndrome_1973/'),
]

# Approved soundtrack masters (the locked music). Kept on the branch in full.
APPROVED = {
 'epic-darwin-hshpai': ['dancing_plague_1518/DANCING_PLAGUE_1518_EXTENDED.wav'],
 'possessed-nuns-soundtrack-gvnd6w': ['soundtrack/THE_POSSESSED_NUNS_FINAL.wav'],
 'ecstatic-planck-owitsf': ['vampire_epidemic/VAMPIRE_EPIDEMIC_V1_CLEAN.wav',
                            'vampire_epidemic/VAMPIRE_EPIDEMIC_CLEAN_MASTER.wav'],
 'dead-queens-dance-music-t7449q': ['dead_queens/THE_DEAD_QUEENS_DANCE_V2.wav'],
 'elegant-hopper-5ynx8d': ['kuru/KURU_JUNGLE_DANCE_V3.wav'],
 'practical-hypatia-ejtk4v': ['yellow_fever/YELLOW_FEVER_FINAL.wav'],
 'determined-gates-470nj5': ['english_sweat/THE_ENGLISH_SWEAT_FINAL.wav'],
 'beautiful-galileo-n0s3b9': ['forgotten_gods_v4/FORGOTTEN_GODS_V4_FULL.wav',
                              'forgotten_gods_v4/FORGOTTEN_GODS_V4_PREVIEW.wav'],
 'follow-piper-medieval-dance-wts8g1': ['pied_piper_soundtrack/PIED_PIPER_NEW_SOUNDTRACK.wav'],
 'danse-macabre-soundtrack-27blrj': ['danse-macabre/DANSE_MACABRE_FINAL.wav'],
 'brazen-bull-soundtrack-iti4iq': ['brazen_bull/BRAZEN_BULL_FINAL_V3.wav'],
 'weirdest-jobs-tiktok-music-ge7u9o': ['medieval_v2/MEDIEVAL_JOBS_V2_FINAL.wav'],
 'funny-euler-j4pqk3': ['music/Craziest_Medieval_Diseases_128BPM_48k24.wav'],
 'tender-dirac-c5xgik': ['music/MEDIEVAL_MEDICINE_V3_MASTER.wav'],
 'christmas-dance-anthem-7le5k4': ['christmas_soundtrack/FINAL_CHRISTMAS_DANCE_MASTER.wav'],
 'practical-bohr-emimkx': ['episodes/stockholm_syndrome_1973/music/full/STOCKHOLM_CRIMINAL_DISCO_FINAL.wav'],
}
# Recordings the user supplied (irreplaceable): keep every file under these prefixes.
USER_SUPPLIED_PREFIXES = ['kuru/v2/laughs_src/', 'brazen_bull/samples_original/']

TEXT_EXT = {'js','mjs','cjs','py','sh','md','json','html','htm','css','csv','txt','svg','toml','cfg',
            'yml','yaml','ini','lrc','srt','vtt','ass','gitignore','xml','glsl','frag','vert','labels','tsv'}
SMALL_LIMIT = 2_000_000
NEVER_KEEP_EXT = {'mp4','mp3','flac','mov','webm','onnx','bin'}

def ls_tree(branch, prefix=''):
    out = subprocess.check_output(['git','ls-tree','-r','-l','-z',f'origin/claude/{branch}'] + (['--', prefix] if prefix else []), cwd=ROOT)
    for rec in out.split(b'\0'):
        if not rec: continue
        meta, path = rec.split(b'\t', 1)
        mode, typ, sha, size = meta.split()
        if typ != b'blob': continue
        yield path.decode(), sha.decode(), int(size)

def ext(p):
    b = os.path.basename(p)
    return b.rsplit('.',1)[-1].lower() if '.' in b else b.lower()

def classify(branch, path, size):
    e = ext(path)
    if path in APPROVED.get(branch, []): return 'approved_master'
    if any(path.startswith(p) for p in USER_SUPPLIED_PREFIXES): return 'user_supplied'
    if e in TEXT_EXT and size < 5_000_000: return 'source'
    if '/node_modules/' in '/'+path or '__pycache__' in path: return 'index'
    if e not in NEVER_KEEP_EXT and size < SMALL_LIMIT: return 'small_asset'
    return 'index'

def main():
    os.makedirs(ARCH, exist_ok=True)
    index_rows, manifest = [], {}
    only = sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else None
    if only:   # keep every other episode's records as they are; their branches are not read
        assert only in [e[0] for e in EPISODES], f'unknown slug {only}'
        with open(os.path.join(ARCH, 'MANIFEST.json')) as f: old = json.load(f)
        manifest = {k: v for k, v in old.items() if k != only}
        with open(os.path.join(ARCH, 'ASSET_INDEX.tsv')) as f:
            for line in f.read().splitlines()[1:]:
                r = line.split('\t')
                if r[0] != only: index_rows.append((r[0], r[1][len('claude/'):], r[2], r[3], r[4], int(r[5]), r[6]))
    for ep in EPISODES:
        slug, branch, title = ep[:3]; prefix = ep[3] if len(ep) > 3 else ''
        if only and slug != only: continue
        head = subprocess.check_output(['git','rev-parse',f'origin/claude/{branch}'], cwd=ROOT, text=True).strip()
        dest = os.path.join(ARCH, 'episodes', slug)
        counts = {}; kept_bytes = 0; files = []
        for path, sha, size in ls_tree(branch, prefix):
            cls = classify(branch, path, size)
            counts[cls] = counts.get(cls, 0) + 1
            if cls == 'index':
                index_rows.append((slug, branch, head, path, sha, size, ext(path)))
                continue
            data = subprocess.check_output(['git','cat-file','blob',sha], cwd=ROOT)
            out = os.path.join(dest, path)
            os.makedirs(os.path.dirname(out), exist_ok=True)
            if not (os.path.exists(out) and os.path.getsize(out) == size):
                with open(out, 'wb') as f: f.write(data)
            kept_bytes += size
            files.append({'path': path, 'blob': sha, 'size': size, 'class': cls})
        manifest[slug] = {'title': title, 'branch': f'claude/{branch}', 'commit': head, **({'path_prefix': prefix} if prefix else {}),
                          'counts': counts, 'kept_bytes': kept_bytes,
                          'approved_masters': APPROVED.get(branch, []), 'files': files}
        print(f'{slug:26s} kept {sum(v for k,v in counts.items() if k!="index"):4d} files {kept_bytes/1e6:7.1f} MB | indexed {counts.get("index",0):3d}')
    manifest = {e[0]: manifest[e[0]] for e in EPISODES if e[0] in manifest}   # the EPISODES order
    with open(os.path.join(ARCH, 'MANIFEST.json'), 'w') as f:
        json.dump(manifest, f, indent=1)
    with open(os.path.join(ARCH, 'ASSET_INDEX.tsv'), 'w') as f:
        f.write('slug\tbranch\tcommit\tpath\tblob\tbytes\text\n')
        for r in index_rows: f.write('\t'.join(map(str, (r[0], 'claude/'+r[1], r[2], r[3], r[4], r[5], r[6]))) + '\n')
    print('index rows:', len(index_rows), ' total indexed MB:', round(sum(r[5] for r in index_rows)/1e6,1))

if __name__ == '__main__':
    main()
