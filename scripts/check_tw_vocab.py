import json, os, re

os.chdir('/home/ubuntu/iching-app/prisma/seed')
files = sorted([f for f in os.listdir('.') if f.startswith('hexagrams-') and f.endswith('-zh-TW.json')])

keywords = ['用户', '信息', '网络', '软件', '鼠标', '程序', '通过']
results = {}

for f in files:
    data = json.load(open(f))
    for h in data:
        num = h.get('number')
        all_text = json.dumps(h, ensure_ascii=False)
        for kw in keywords:
            if kw in all_text:
                idx = all_text.index(kw)
                ctx = all_text[max(0,idx-15):idx+25]
                results.setdefault(num, []).append((kw, ctx))

print(f"Scanned {len(files)} zh-TW files")
print(f"Found hits in {len(results)} hexagrams")
for num in sorted(results):
    for kw, ctx in results[num]:
        field_hint = 'judgment' if 'judgment' in ctx else ('modernApplication' if 'modern' in ctx or '应用' in ctx else 'other')
        print(f"  hex#{num:2d} '{kw}' ({field_hint}): ...{ctx}...")
