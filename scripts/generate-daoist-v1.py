#!/usr/bin/env python3
"""
道家日课 v1 全量生成脚本
分批调用 Claude API，严格按 v1 prompt 规范生成 120 条
"""

import json
import os
import sys
import time
import re
import httpx

API_KEY = os.environ.get("SKY_CLAUDE_API_KEY")
BASE_URL = "https://sky.tinyandbeautiful.com"
MODEL = "claude-sonnet-4-6"
OUTPUT_FILE = "scripts/data/daoist-lessons.json"

# ── 清静经 14 节 classicText ──
QINGJING_TEXTS = {
    82: "大道无形，生育天地；大道无情，运行日月；大道无名，长养万物。吾不知其名，强名曰道。",
    83: "夫道者，有清有浊，有动有静。天清地浊，天动地静。",
    84: "男清女浊，男动女静。降本流末，而生万物。",
    85: "清者浊之源，动者静之基。",
    86: "人能常清静，天地悉皆归。",
    87: "夫人神好清，而心扰之；人心好静，而欲牵之。",
    88: "常能遣其欲，而心自静；澄其心，而神自清。",
    89: "自然六欲不生，三毒消灭。所以不能者，为心未澄，欲未遣也。",
    90: "能遣之者，内观其心，心无其心。",
    91: "外观其形，形无其形；远观其物，物无其物。三者既悟，唯见于空。",
    92: "观空亦空，空无所空；所空既无，无无亦无。",
    93: "无无既无，湛然常寂。寂无所寂，欲岂能生？",
    94: "欲既不生，即是真静。真常应物，真常得性。",
    95: "常应常静，常清静矣。如此清静，渐入真道。",
}

# ── 感应篇 15 段 classicText ──
GANYING_TEXTS = {
    96: "太上曰：祸福无门，惟人自召；善恶之报，如影随形。",
    97: "是以天地有司过之神，依人所犯轻重，以夺人算。算减则贫耗，多逢忧患。",
    98: "人皆恶之，刑祸随之，吉庆避之，恶星灾之，算尽则死。",
    99: "又有三台北斗神君，在人头上，录人罪恶，夺其纪算。",
    100: "又有三尸神，在人身中，每到庚申日，辄上诣天曹，言人罪过。",
    101: "是道则进，非道则退。不履邪径，不欺暗室。",
    102: "积德累功，慈心于物。忠孝友悌，正己化人。",
    103: "矜孤恤寡，敬老怀幼。昆虫草木，犹不可伤。",
    104: "宜悯人之凶，乐人之善；济人之急，救人之危。",
    105: "见人之得，如己之得；见人之失，如己之失。",
    106: "不彰人短，不炫己长。遏恶扬善，推多取少。",
    107: "受辱不怨，受宠若惊。施恩不求报，与人不追悔。",
    108: "所谓善人，人皆敬之，天道佑之，福禄随之。",
    109: "众邪远之，神灵卫之，所作必成，神仙可冀。",
    110: "欲求天仙者，当立一千三百善；欲求地仙者，当立三百善。",
}

# ── 庄子 10 则 ──
ZHUANGZI_DATA = {
    111: {
        "title": "庄子 · 逍遥游",
        "classicText": "北冥有鱼，其名为鲲。鲲之大，不知其几千里也；化而为鸟，其名为鹏。鹏之背，不知其几千里也；怒而飞，其翼若垂天之云。是鸟也，海运则将徙于南冥。南冥者，天池也。鹏之徙于南冥也，水击三千里，抟扶摇而上者九万里，去以六月息者也。",
        "sourceRef": "庄子·逍遥游",
    },
    112: {
        "title": "庄子 · 齐物论",
        "classicText": "昔者庄周梦为胡蝶，栩栩然胡蝶也，自喻适志与！不知周也。俄然觉，则蘧蘧然周也。不知周之梦为胡蝶与，胡蝶之梦为周与？周与胡蝶，则必有分矣。此之谓物化。",
        "sourceRef": "庄子·齐物论",
    },
    113: {
        "title": "庄子 · 养生主",
        "classicText": "庖丁为文惠君解牛，手之所触，肩之所倚，足之所履，膝之所踦，砉然向然，奏刀騞然，莫不中音。合于桑林之舞，乃中经首之会。文惠君曰：善哉！技盖至此乎？庖丁释刀对曰：臣之所好者，道也，进乎技矣。以无厚入有间，恢恢乎其于游刃必有余地矣。",
        "sourceRef": "庄子·养生主",
    },
    114: {
        "title": "庄子 · 人间世",
        "classicText": "回曰：敢问心斋。仲尼曰：若一志，无听之以耳而听之以心，无听之以心而听之以气。听止于耳，心止于符。气也者，虚而待物者也。唯道集虚。虚者，心斋也。",
        "sourceRef": "庄子·人间世",
    },
    115: {
        "title": "庄子 · 德充符",
        "classicText": "使之和豫通而不失于兑，使日夜无郤而与物为春，是接而生时于心者也。是之谓才全。",
        "sourceRef": "庄子·德充符",
    },
    116: {
        "title": "庄子 · 大宗师",
        "classicText": "颜回曰：回益矣。仲尼曰：何谓也？曰：回忘仁义矣。曰：可矣，犹未也。他日复见，曰：回益矣。曰：何谓也？曰：回忘礼乐矣。曰：可矣，犹未也。他日复见，曰：回益矣。曰：何谓也？曰：回坐忘矣。仲尼蹴然曰：何谓坐忘？颜回曰：堕肢体，黜聪明，离形去知，同于大通，此谓坐忘。",
        "sourceRef": "庄子·大宗师",
    },
    117: {
        "title": "庄子 · 应帝王",
        "classicText": "南海之帝为儵，北海之帝为忽，中央之帝为浑沌。儵与忽时相与遇于浑沌之地，浑沌待之甚善。儵与忽谋报浑沌之德，曰：人皆有七窍以视听食息，此独无有，尝试凿之。日凿一窍，七日而浑沌死。",
        "sourceRef": "庄子·应帝王",
    },
    118: {
        "title": "庄子 · 秋水",
        "classicText": "井蛙不可以语于海者，拘于虚也；夏虫不可以语于冰者，笃于时也；曲士不可以语于道者，束于教也。",
        "sourceRef": "庄子·秋水",
    },
    119: {
        "title": "庄子 · 至乐",
        "classicText": "庄子妻死，惠子吊之，庄子则方箕踞鼓盆而歌。惠子曰：与人居，长子老身，死不哭亦足矣，又鼓盆而歌，不亦甚乎！庄子曰：不然。是其始死也，我独何能无概然！察其始而本无生，非徒无生也而本无形，非徒无形也而本无气。",
        "sourceRef": "庄子·至乐",
    },
    120: {
        "title": "庄子 · 外物",
        "classicText": "筌者所以在鱼，得鱼而忘筌；蹄者所以在兔，得兔而忘蹄；言者所以在意，得意而忘言。吾安得夫忘言之人而与之言哉！",
        "sourceRef": "庄子·外物",
    },
}

# ── 共用风格约束 ──
STYLE_CONSTRAINTS = """
【文本风格硬约束】

wisdom（250-380字，三段式，段间用两个换行分隔）：
- 段1·本义：解释原文核心观点，至少一次用「」引用原文关键字句。
- 段2·现代对照：职场、人际、自我管理的具体场景，要有画面感（如「一个刚晋升的人」「开会时抢着发言的同事」），不得只讲抽象道理。
- 段3·反向提醒：一两句话的落脚，语气收敛、不喊口号。

action（30-50字）：
- 动词开头，具体可执行，场景化。
- 结尾禁用字：的、之、一个、写下、接受、感受、体会、尝试。
- 合格例：「今天在一次会议中主动让同事先发言，记录对方观点后再补充自己的看法。」
- 不合格例：「今天练习放下执念的一个方法」「去感受内心的宁静」

meditation（80-150字）：
- 身体感知 + 画面引导 + 呼吸收束三要素。
- 禁用祈使语气（「请你」「让我们」），改用「轻轻闭上眼睛」「想象」「感受」。
- 结尾落在一种具体的内在状态，不抛开放式问题。

标点硬约束：
- 所有引用一律用中文「」，禁止英文 " '。
- 句末用「。」，禁用「.」。
- 省略号用「……」，禁用「...」。
- 禁止出现 markdown 语法（*、#、-、代码反引号等）。

禁用词（出现即不合格）：
绝对化：一定、必然、肯定、必将、绝对、毫无疑问
谄媚：太棒、完美、非常好、极其精彩、超凡脱俗
空洞：众所周知、毋庸置疑、不言而喻、众生皆知
鸡汤：星辰大海、诗和远方、向阳而生、治愈系

去重约束：
- subtitle 全体唯一，不得有任何重复。
- wisdom 首句前12字跨条唯一。
- action 开头在「今天在……」「今晚……」「明天……」「此刻……」「选一件……」「下次……」「午休时……」之间轮换，不得连续5条同一模板。
"""


def build_daodejing_prompt(batch_start: int, batch_end: int, existing_subtitles: list[str]) -> str:
    """道德经批次 prompt"""
    items = []
    for i in range(batch_start, batch_end + 1):
        items.append(f"  dayIndex={i}, slug=daodejing-{i:02d}, sourceRef=道德经第{i}章")

    existing_note = ""
    if existing_subtitles:
        existing_note = f"\n\n【已使用的 subtitle（不得重复）】\n{', '.join(existing_subtitles)}\n"

    return f"""你是一位精通道家哲学的国学导师。现在为「每日古典智慧·道家」系列批量生成内容。

【本批任务】生成道德经 dayIndex {batch_start}-{batch_end}，共 {batch_end - batch_start + 1} 条。

每条对应道德经一章，dayIndex = 章号。classicText 必须是该章的实际原文（不可杜撰），100-250字节选核心段落即可。

条目列表：
{chr(10).join(items)}
{existing_note}
{STYLE_CONSTRAINTS}

【输出格式】只输出 JSON 数组，不要任何外层解释、markdown包裹、注释。每个对象字段顺序：
school, dayIndex, slug, title, subtitle, classicText, wisdom, action, meditation, sourceRef

title 格式：道德经 · 第X章
subtitle：4-8字点睛，本批内+已有列表中不得重复

示例（仅供格式参考，不要照抄内容）：
[
  {{
    "school": "daoist",
    "dayIndex": 1,
    "slug": "daodejing-01",
    "title": "道德经 · 第一章",
    "subtitle": "道可道，玄之又玄",
    "classicText": "道可道，非常道；名可名，非常名。无名天地之始，有名万物之母。故常无欲，以观其妙；常有欲，以观其徼。此两者同出而异名，同谓之玄，玄之又玄，众妙之门。",
    "wisdom": "「道可道，非常道」——老子开篇便指出，能被言说的道并非永恒之道。这不是文字游戏，而是提醒我们：语言和概念只是指向月亮的手指，不是月亮本身。真正的道，超越了一切定义和分类。\\n\\n想象一个产品经理在白板上画满了用户画像和流程图，却始终抓不住用户真正的痛点。数据和模型都是「可道」的部分，而那个让产品真正打动人的东西，往往藏在数据之外——一次偶然的用户对话、一个未被记录的使用场景。\\n\\n不必急于给一切贴标签。有时候承认「我还没完全理解」，反而比自信满满的结论更接近真相。",
    "action": "今天在做一个判断前，先停下来问自己：我是在用概念替代思考，还是真的理解了这件事。",
    "meditation": "轻轻闭上眼睛，双手放在膝盖上，感受呼吸从鼻尖进出的温度变化。想象自己站在一扇半开的门前，门内是无尽的幽暗，不急着推开，也不急着关上。每一次呼气，放下一个确定的答案；每一次吸气，迎接一份未知的可能。在这片不确定中，安静地待一会儿。",
    "sourceRef": "道德经第1章"
  }}
]

现在生成 dayIndex {batch_start} 到 {batch_end} 的完整 JSON 数组。"""


def build_qingjing_prompt(batch_start: int, batch_end: int, existing_subtitles: list[str]) -> str:
    """清静经批次 prompt"""
    items_detail = []
    for di in range(batch_start, batch_end + 1):
        sec = di - 81
        items_detail.append(f'  dayIndex={di}, slug=qingjing-{sec:02d}, sourceRef=太上老君说常清静经第{sec}节\n  classicText（必须原样使用）: {QINGJING_TEXTS[di]}')

    existing_note = ""
    if existing_subtitles:
        existing_note = f"\n\n【已使用的 subtitle（不得重复）】\n{', '.join(existing_subtitles)}\n"

    return f"""你是一位精通道家哲学的国学导师。现在为「每日古典智慧·道家」系列批量生成内容。

【本批任务】生成清静经 dayIndex {batch_start}-{batch_end}，共 {batch_end - batch_start + 1} 条。

每条的 classicText 已指定，必须原样使用，不得修改、合并或跨节引用。

条目列表：
{chr(10).join(items_detail)}
{existing_note}
{STYLE_CONSTRAINTS}

【输出格式】只输出 JSON 数组。每个对象字段顺序：
school, dayIndex, slug, title, subtitle, classicText, wisdom, action, meditation, sourceRef

title 格式：清静经 · 第X节
subtitle：4-8字点睛，不得与已有列表重复

现在生成 dayIndex {batch_start} 到 {batch_end} 的完整 JSON 数组。"""


def build_ganying_prompt(batch_start: int, batch_end: int, existing_subtitles: list[str]) -> str:
    """感应篇批次 prompt"""
    items_detail = []
    for di in range(batch_start, batch_end + 1):
        sec = di - 95
        items_detail.append(f'  dayIndex={di}, slug=ganying-{sec:02d}, sourceRef=太上感应篇第{sec}段\n  classicText（必须原样使用）: {GANYING_TEXTS[di]}')

    existing_note = ""
    if existing_subtitles:
        existing_note = f"\n\n【已使用的 subtitle（不得重复）】\n{', '.join(existing_subtitles)}\n"

    return f"""你是一位精通道家哲学的国学导师。现在为「每日古典智慧·道家」系列批量生成内容。

【本批任务】生成太上感应篇 dayIndex {batch_start}-{batch_end}，共 {batch_end - batch_start + 1} 条。

每条的 classicText 已指定，必须原样使用，不得修改、合并或跨段引用。

条目列表：
{chr(10).join(items_detail)}
{existing_note}
{STYLE_CONSTRAINTS}

【输出格式】只输出 JSON 数组。每个对象字段顺序：
school, dayIndex, slug, title, subtitle, classicText, wisdom, action, meditation, sourceRef

title 格式：太上感应篇 · 第X段
subtitle：4-8字点睛，不得与已有列表重复

现在生成 dayIndex {batch_start} 到 {batch_end} 的完整 JSON 数组。"""


def build_zhuangzi_prompt(batch_start: int, batch_end: int, existing_subtitles: list[str]) -> str:
    """庄子批次 prompt"""
    items_detail = []
    for di in range(batch_start, batch_end + 1):
        d = ZHUANGZI_DATA[di]
        items_detail.append(f'  dayIndex={di}, slug=zhuangzi-{di-110:02d}, title={d["title"]}, sourceRef={d["sourceRef"]}\n  classicText（必须原样使用）: {d["classicText"]}')

    existing_note = ""
    if existing_subtitles:
        existing_note = f"\n\n【已使用的 subtitle（不得重复）】\n{', '.join(existing_subtitles)}\n"

    return f"""你是一位精通道家哲学的国学导师。现在为「每日古典智慧·道家」系列批量生成内容。

【本批任务】生成庄子选段 dayIndex {batch_start}-{batch_end}，共 {batch_end - batch_start + 1} 条。

每条的 title、classicText、sourceRef 已指定，必须原样使用。
{existing_note}
{STYLE_CONSTRAINTS}

条目列表：
{chr(10).join(items_detail)}

【输出格式】只输出 JSON 数组。每个对象字段顺序：
school, dayIndex, slug, title, subtitle, classicText, wisdom, action, meditation, sourceRef

subtitle：4-8字点睛，不得与已有列表重复

现在生成 dayIndex {batch_start} 到 {batch_end} 的完整 JSON 数组。"""


def call_api(prompt: str, max_tokens: int = 4000) -> str:
    """调用 Claude API（流式，避免 Gateway 超时）"""
    headers = {
        "x-api-key": API_KEY,
        "content-type": "application/json",
        "anthropic-version": "2023-06-01",
    }
    body = {
        "model": MODEL,
        "max_tokens": min(max_tokens, 4000),
        "stream": True,
        "messages": [{"role": "user", "content": prompt}],
    }
    chunks = []
    with httpx.stream(
        "POST",
        f"{BASE_URL}/v1/messages",
        headers=headers,
        json=body,
        timeout=120,
    ) as resp:
        resp.raise_for_status()
        for line in resp.iter_lines():
            if line.startswith("data: "):
                data_str = line[6:]
                if data_str == "[DONE]":
                    break
                try:
                    ev = json.loads(data_str)
                    if ev.get("type") == "content_block_delta":
                        delta = ev.get("delta", {})
                        if delta.get("type") == "text_delta":
                            chunks.append(delta.get("text", ""))
                    elif ev.get("type") == "message_delta":
                        usage = ev.get("usage", {})
                        stop = ev.get("delta", {}).get("stop_reason", "?")
                        print(f"  output_tokens={usage.get('output_tokens','?')}, stop={stop}")
                except json.JSONDecodeError:
                    pass
    return "".join(chunks)


def extract_json_array(text: str) -> list:
    """从 API 响应中提取 JSON 数组"""
    # 去掉可能的 markdown 包裹
    text = text.strip()
    if text.startswith("```"):
        text = re.sub(r'^```\w*\n?', '', text)
        text = re.sub(r'\n?```$', '', text)
        text = text.strip()

    # 找到第一个 [ 和最后一个 ]
    start = text.find('[')
    end = text.rfind(']')
    if start == -1 or end == -1:
        raise ValueError("No JSON array found in response")

    json_str = text[start:end+1]
    # 修复模型输出的裸控制字符（\n \t \r 等）
    json_str = re.sub(r'(?<!\\)[\x00-\x08\x0b\x0c\x0e-\x1f]', '', json_str)
    # 修复字符串内的裸换行（最常见问题）
    def fix_newlines(m):
        return m.group(0).replace('\n', '\\n').replace('\r', '\\r').replace('\t', '\\t')
    json_str = re.sub(r'"(?:[^"\\]|\\.)*"', fix_newlines, json_str, flags=re.DOTALL)
    return json.loads(json_str)


TEMP_FILE = "/tmp/daoist-partial.json"

def save_partial(items: list):
    """每批完成后追加保存"""
    existing = []
    try:
        with open(TEMP_FILE, "r", encoding="utf-8") as f:
            existing = json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        pass
    existing.extend(items)
    with open(TEMP_FILE, "w", encoding="utf-8") as f:
        json.dump(existing, f, ensure_ascii=False, indent=2)
    print(f"  💾 已保存 {len(existing)} 条到 {TEMP_FILE}")

def load_partial() -> tuple[list, list, int]:
    """加载已有进度，返回 (items, subtitles, max_day_index)"""
    try:
        with open(TEMP_FILE, "r", encoding="utf-8") as f:
            items = json.load(f)
        subtitles = [item.get("subtitle", "") for item in items]
        max_di = max((item.get("dayIndex", 0) for item in items), default=0)
        print(f"  📂 加载已有进度：{len(items)} 条，最大 dayIndex={max_di}")
        return items, subtitles, max_di
    except (FileNotFoundError, json.JSONDecodeError):
        return [], [], 0


def generate_batch(prompt: str, expected_count: int, label: str, max_retries: int = 3) -> list:
    """生成一批并验证数量"""
    for attempt in range(max_retries):
        print(f"\n{'='*60}")
        print(f"生成 {label} (attempt {attempt+1}/{max_retries})")
        print(f"{'='*60}")

        try:
            text = call_api(prompt, max_tokens=4000)
            items = extract_json_array(text)
            print(f"  解析到 {len(items)} 条")

            if len(items) != expected_count:
                print(f"  ⚠️ 期望 {expected_count} 条，实际 {len(items)} 条")
                if attempt < max_retries - 1:
                    print("  重试...")
                    time.sleep(3)
                    continue
                else:
                    print("  使用已有结果")

            save_partial(items)
            return items

        except Exception as e:
            print(f"  ❌ 错误: {e}")
            if attempt < max_retries - 1:
                print("  重试...")
                time.sleep(5)
            else:
                raise

    return []


def main():
    if not API_KEY:
        print("❌ SKY_CLAUDE_API_KEY not set")
        sys.exit(1)

    # ── 断点续跑：加载已有进度 ──
    all_items, all_subtitles, max_done = load_partial()
    print(f"断点续跑：从 dayIndex {max_done + 1} 开始")

    def should_skip(batch_end: int) -> bool:
        return batch_end <= max_done

    # ── 道德经 1-81，每批 3 条 ──
    daodejing_batches = [(i, min(i+2, 81)) for i in range(1, 82, 3)]
    for batch_start, batch_end in daodejing_batches:
        if should_skip(batch_end):
            print(f"  ⏭ 跳过 道德经 {batch_start}-{batch_end}（已完成）")
            continue
        prompt = build_daodejing_prompt(batch_start, batch_end, all_subtitles)
        items = generate_batch(prompt, batch_end - batch_start + 1, f"道德经 {batch_start}-{batch_end}")
        all_items.extend(items)
        all_subtitles.extend(item.get("subtitle", "") for item in items)
        time.sleep(2)

    # ── 清静经 82-95，每批 3 条 ──
    for batch_start in range(82, 96, 3):
        batch_end = min(batch_start + 2, 95)
        if should_skip(batch_end):
            print(f"  ⏭ 跳过 清静经 {batch_start}-{batch_end}（已完成）")
            continue
        prompt = build_qingjing_prompt(batch_start, batch_end, all_subtitles)
        items = generate_batch(prompt, batch_end - batch_start + 1, f"清静经 {batch_start}-{batch_end}")
        all_items.extend(items)
        all_subtitles.extend(item.get("subtitle", "") for item in items)
        time.sleep(2)

    # ── 感应篇 96-110，每批 3 条 ──
    for batch_start in range(96, 111, 3):
        batch_end = min(batch_start + 2, 110)
        if should_skip(batch_end):
            print(f"  ⏭ 跳过 感应篇 {batch_start}-{batch_end}（已完成）")
            continue
        prompt = build_ganying_prompt(batch_start, batch_end, all_subtitles)
        items = generate_batch(prompt, batch_end - batch_start + 1, f"感应篇 {batch_start}-{batch_end}")
        all_items.extend(items)
        all_subtitles.extend(item.get("subtitle", "") for item in items)
        time.sleep(2)

    # ── 庄子 111-120，每批 3 条 ──
    for batch_start in range(111, 121, 3):
        batch_end = min(batch_start + 2, 120)
        if should_skip(batch_end):
            print(f"  ⏭ 跳过 庄子 {batch_start}-{batch_end}（已完成）")
            continue
        prompt = build_zhuangzi_prompt(batch_start, batch_end, all_subtitles)
        items = generate_batch(prompt, batch_end - batch_start + 1, f"庄子 {batch_start}-{batch_end}")
        all_items.extend(items)
        all_subtitles.extend(item.get("subtitle", "") for item in items)
        time.sleep(2)

    # ── 排序 ──
    all_items.sort(key=lambda x: x.get("dayIndex", 0))

    print(f"\n{'='*60}")
    print(f"总计生成 {len(all_items)} 条")
    print(f"{'='*60}")

    # ── 写入文件 ──
    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        json.dump(all_items, f, ensure_ascii=False, indent=2)
    print(f"✅ 写入 {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
