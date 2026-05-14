#!/usr/bin/env python3
"""
Fast comparison: OpenCC 'tw' vs 'twp' for hex 1.
Then scan all 64 hexagrams for content that WOULD change.
"""
import json, os, subprocess, re

os.chdir('/home/ubuntu/iching-app/prisma/seed')

def opencc_convert(text, locale_pair):
    cmd = ['node', '-e', '''const O=require('opencc-js');const c=O.ConverterFactory(O.Locale.from.cn,O.Locale.to.''' + locale_pair + ''');process.stdout.write(c(''' + json.dumps(text) + '''));''']
    r = subprocess.run(cmd, capture_output=True, text=True)
    return r.stdout

# ── Hex 1 detailed comparison ──
zh = json.load(open('hexagrams-1-8.json'))
h1_zh = [x for x in zh if x.get('number') == 1][0]

fields_to_scan = ['judgmentZh', 'judgmentDetailZh', 'imageZh', 'imageDetailZh',
                  'interpretationZh', 'overviewZh', 'modernApplicationZh', 'historicalStoryZh']

print("="*80)
print("HEX 1 (乾) — modernApplicationZh diff: tw vs twp")
print("="*80)

s = h1_zh.get('modernApplicationZh', '')
tw = opencc_convert(s, 'tw')
twp = opencc_convert(s, 'twp')
if tw == twp:
    print("IDENTICAL")
else:
    print("DIFFERS:")
    for i, (a, b) in enumerate(zip(tw.split('\n'), twp.split('\n'))):
        if a != b:
            print(f"  tw:  {a}")
            print(f"  twp: {b}")

# ── All 64 hexagrams: quick scan ──
# 'twp'-specific vocab patterns: if simplified text contains these,
# tw and twp results will differ.
TWP_PATTERNS = {
    '信息': '資訊', '网络': '網路', '通过': '透過', '软件': '軟體',
    '鼠标': '滑鼠', '程序': '程式', '用户': '使用者', '对象': '物件',
    '计算机': '電腦', '服务器': '伺服器',
}

print("\n"+"="*80)
print("SCAN: Hexagrams with 'twp' convertible content (quick check)")
print("="*80)

content_files = sorted([f for f in os.listdir('.') if f.startswith('hexagrams-') and f.endswith('.json') and 'zh-TW' not in f])

affected_fields = {}  # hex_num -> [field_names]

for f in content_files:
    data = json.load(open(f))
    for h in data:
        num = h.get('number')
        for field in fields_to_scan:
            val = h.get(field)
            if isinstance(val, str):
                if any(simp in val for simp in TWP_PATTERNS.keys()):
                    affected_fields.setdefault(num, []).append(field)

total_fields = sum(len(v) for v in affected_fields.values())
print(f"  Hexagrams with twp-convertible content: {len(affected_fields)}/64")
print(f"  Total content fields affected: {total_fields}")
print(f"  Hex numbers: {sorted(affected_fields.keys())}")
print()

# Show details for first 5 affected hexes
for num in sorted(affected_fields.keys())[:5]:
    h = [x for x in json.load(open(content_files[(num-1)//8])) if x.get('number') == num][0]
    print(f"\n  hex #{num}:")
    for field in ['modernApplicationZh', 'overviewZh', 'judgmentDetailZh', 'imageDetailZh']:
        val = h.get(field, '')
        if isinstance(val, str):
            hits = [(s, t) for s, t in TWP_PATTERNS.items() if s in val]
            if hits:
                for s, t in hits:
                    idx = val.index(s)
                    ctx = val[max(0,idx-10):idx+len(s)+10]
                    print(f"    {field}: '{s}' → '{t}' in ...{ctx}...")

print("\nDone.")
