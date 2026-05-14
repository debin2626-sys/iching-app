第 3 步改动完成，build 通过 ✅ (1816/1816 静态页面)

=== 改动文件清单 ===

## 新建文件
1. src/lib/locale-field.ts  —— pickField/pickLineField/pickHexagramName helper

## 修改文件
2. src/lib/hexagram-data.ts
   - loadAllHexagrams() → loadAllHexagrams(locale)
   - getHexagramFullData(num) → getHexagramFullData(num, locale)
   - _cache 按 locale 分键: _cache['zh'] / _cache['zh-TW'] / _cache['en']
   - locale===zh-TW 时读 hexagrams-*-zh-TW.json; zh/en 读原文件
   - 接口加了 *ZhTW 可选字段类型

3. src/app/api/hexagram/[number]/route.ts
   - request 改为 NextRequest，从 URL 读 ?locale= 参数
   - parseHexagramLocale 验证 locale（非法值 fallback 'zh'）
   - 传 locale 给 getHexagramFullData(num, locale)
   - zh-TW 绕过 DB（DB 无 ZhTW 字段），fall through 到 seed

4. src/app/[locale]/hexagrams/[id]/page.tsx
   - getHexagramFullData(num, locale as ...) 传 locale
   - SEO metadata 已有正确的 zh-TW 分支（nameZhTW fallback），不改

5. src/components/hexagrams/HexagramDetailContent.tsx
   - isZh 拆成 isZhUI（UI 标签）+ hexLocale（数据字段选择）
   - 所有 data.judgmentZh / data.imageZh / data.overviewZh 等
     统一通过 pickField / pickLineField helper 选取
   - fetch(/api/hexagram/...) 加 ?locale=${locale}
   - 添加 [key: string]: unknown 以兼容 index signature

6. src/components/hexagrams/HexagramHero.tsx
   - h1 标题用 pickHexagramName(data, hexLocale)
   - 添加 nameZhTW/traditionalName/traditionalNameTW 字段 + index signature

7. src/components/result/ResultContent.tsx
   - useHexagramData(hexNum) → useHexagramData(hexNum, locale)
   - fetch 加 ?locale=${locale}
   - locale 加入 useCallback 依赖

## 辅助脚本改动
8. scripts/generate-hexagrams-zh-TW.ts
   - 修复 TypeScript 类型（改为 string[] + index signature + 迭代用索引勿解构）
   - OpenCC.Locale.to.twp → OpenCC.Locale.to.tw（类型定义兼容）

9. scripts/patch-hexagrams-zh-tw.ts
   - OpenCC.Locale.to.twp → OpenCC.Locale.to.tw
