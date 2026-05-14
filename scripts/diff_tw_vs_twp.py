#!/usr/bin/env python3
"""Compare twp (new) vs tw (old) zh-TW seed files, output focused diff report."""
import json, os, re

SEED_DIR = '/home/ubuntu/iching-app/prisma/seed'
BACKUP_DIR = None
for d in sorted(os.listdir(SEED_DIR)):
    if d.startswith('.backup-tw-'):
        BACKUP_DIR = os.path.join(SEED_DIR, d)
        break

if not BACKUP_DIR:
    print("ERROR: no backup dir found")
    exit(1)

print(f"Backup: {BACKUP_DIR}")

os.chdir(SEED_DIR)
new_files = sorted([f for f in os.listdir('.') if f.startswith('hexagrams-') and f.endswith('-zh-TW.json')])

CONTENT_FIELDS = [
    'nameZhTW', 'traditionalNameTW',
    'judgmentZhTW', 'imageZhTW', 'interpretationZhTW', 'overviewZhTW',
    'judgmentDetailZhTW', 'imageDetailZhTW',
    'modernApplicationZhTW', 'historicalStoryZhTW',
]

changes = []  # (hex_num, field, old_val, new_val)
object_to_wu_jian = []  # Track 對象→物件 specifically

for fname in new_files:
    new_data = json.load(open(fname))
    old_data = json.load(open(os.path.join(BACKUP_DIR, fname)))
    
    for hn, ho in zip(new_data, old_data):
        num = hn.get('number')
        for field in CONTENT_FIELDS:
            nv = hn.get(field, '')
            ov = ho.get(field, '')
            if nv != ov:
                changes.append((num, field, ov, nv))

# Sort by hex number then field
changes.sort(key=lambda x: (x[0], x[1]))

# Count by type
twp_count = len(changes)
object_hits = [c for c in changes if '對象' in c[2] or '對象' in c[3] or '物件' in c[2] or '物件' in c[3]]
# More precise: 對象 in old → 物件 in new
object_conversions = [c for c in changes if ('對象' in c[2] or '物件' in c[2]) and ('對象' in c[3] or '物件' in c[3])]

print(f"\n{'='*80}")
print(f"TOTAL FIELDS CHANGED: {twp_count}")
print(f"HEXAGRAMS AFFECTED: {len(set(c[0] for c in changes))}/64")
print(f"{'='*80}\n")

# Output detailed changes
print("DETAILED DIFF (hex #, field, old->new first 40 chars):")
print("-"*80)
for num, field, ov, nv in changes:
    ov_short = ov[:40].replace('\n', ' ')
    nv_short = nv[:40].replace('\n', ' ')
    marker = ''
    if '對象' in ov and '物件' in nv:
        marker = '  ⚠️ 對象→物件'
    elif '對象' in ov or '物件' in nv:
        marker = f'  ⚠️ 对象相关: old有對象={("對象" in ov)} new有物件={("物件" in nv)}'
    print(f"  #{num:2d} {field:30s} old: {ov_short}")
    print(f"       {'':30s} new: {nv_short}{marker}")
    print()

print(f"\n{'='*80}")
print(f"OBJECT→WUJIAN (對象→物件) DETAILS:")
print(f"{'='*80}")
obj_details = [c for c in changes if '對象' in str(c[2]) or '物件' in str(c[3])]
if obj_details:
    for num, field, ov, nv in obj_details:
        print(f"\n  #{num} {field}:")
        # Find the exact sentence
        old_sentences = ov.split('。')
        new_sentences = nv.split('。')
        for o, n in zip(old_sentences, new_sentences):
            if '對象' in o or '物件' in o or '對象' in n or '物件' in n:
                print(f"    old: {o.strip()}")
                print(f"    new: {n.strip()}")
                print()
else:
    print("  None found (no 對象→物件 conversion in any field)")

# Also grep for raw 對象 in new files to be safe
all_new_text = ''
for fname in new_files:
    all_new_text += json.dumps(json.load(open(fname)), ensure_ascii=False)
print(f"\n  Grep for 對象 in new files: {all_new_text.count('對象')} hits")
print(f"  Grep for 物件 in new files: {all_new_text.count('物件')} hits")
