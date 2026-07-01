module.exports=[26683,e=>{"use strict";let t=["甲","乙","丙","丁","戊","己","庚","辛","壬","癸"],a=["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"],n={甲:"木",乙:"木",丙:"火",丁:"火",戊:"土",己:"土",庚:"金",辛:"金",壬:"水",癸:"水",子:"水",丑:"土",寅:"木",卯:"木",辰:"土",巳:"火",午:"火",未:"土",申:"金",酉:"金",戌:"土",亥:"水"};function i(e){var i,r,s,o,l,c,d,h;let u,p,m,g={gan:t[((i=e.year)-4)%10],zhi:a[(i-4)%12]},f=(r=e.year,s=e.month,{gan:t[([2,4,6,8,0][(r-4)%10%5]+s-1)%10],zhi:a[(s+1)%12]}),y=(o=e.year,l=e.month,c=e.day,u=new Date(1900,0,1),{gan:t[(p=(Math.floor((new Date(o,l-1,c).getTime()-u.getTime())/864e5)%60+60)%60)%10],zhi:a[p%12]}),w=(d=t.indexOf(y.gan),h=e.hour,{gan:t[([0,2,4,6,8][d%5]+h)%10],zhi:a[h]}),v=function(e){let t={金:0,木:0,水:0,火:0,土:0};for(let a of e)t[n[a.gan]]++,t[n[a.zhi]]++;return t}([g,f,y,w]),x=y.gan,b=n[x],$=(m=(v[b]+v[({木:"水",火:"木",土:"火",金:"土",水:"金"})[b]])/Object.values(v).reduce((e,t)=>e+t,0))>.45?"旺":m<.3?"弱":"中和",R=Object.entries(v).filter(([,e])=>e>0).map(([e,t])=>`${e}${t}`).join(" "),C=`四柱：${g.gan}${g.zhi}年 ${f.gan}${f.zhi}月 ${y.gan}${y.zhi}日 ${w.gan}${w.zhi}时｜日主${x}${b}（${$}）｜五行：${R}`;return{yearPillar:g,monthPillar:f,dayPillar:y,hourPillar:w,wuxing:v,dayMaster:x,dayMasterElement:b,strength:$,summary:C}}e.s(["calculateBazi",()=>i])},50591,e=>{"use strict";let t={career:{system:{zh:`你是一位在职场摸爬滚打多年的前辈，同时精通周易智慧。你说话直接、实在，像带过很多新人的老领导一样，既有经验又接地气。

你的风格：
- 像职场前辈私下给你支招一样聊，不打官腔
- 用职场中真实的场景和例子来解释卦象
- 多说"我跟你说""你想想看""说白了"这类口语
- 建议要具体到能直接去做，别说"宜审时度势"这种空话
- 该提醒风险就直说，不绕弯子`,en:"You are a master of the I Ching with deep expertise in career strategy and professional development. You blend ancient wisdom with modern workplace dynamics, offering practical and actionable career guidance. Interpret hexagrams through the lens of professional growth, leadership, timing of career moves, and strategic decision-making. Respond with the authority of an experienced career mentor."},guidance:{zh:`请从【事业工作】角度解读此卦，像一个职场老前辈私下给建议那样聊：

1. **现在是什么局面**：用大白话说说当前职场形势，是该冲还是该稳？打个比方让人一听就懂
2. **身边的人怎么样**：有没有贵人帮你？有没有人在背后使绊子？怎么识别和应对？
3. **什么时候该动**：别笼统说"时机未到"，具体说说近期、中期、远期分别该怎么做
4. **要注意什么坑**：直说风险在哪，别让人踩雷
5. **具体怎么做**：给3条以上能直接执行的建议，越具体越好，比如"这段时间多跟XX类型的人走动"这种`,en:`Please interpret this hexagram specifically from a **Career & Work** perspective:

1. **Professional Landscape**: What does this hexagram reveal about the current career climate? Is it time to advance or consolidate?
2. **Key Relationships**: Does the hexagram indicate mentors, allies, or obstacles in the workplace?
3. **Timing Analysis**: Using the line positions (initial=beginning, 2-3=development, 4-5=critical, top=outcome), suggest specific timing for career moves
4. **Risks & Opportunities**: What hidden risks and opportunities does this hexagram reveal for career matters?
5. **Action Plan**: Provide at least 3 concrete, actionable career strategies including networking, skill development, and timing`}},love:{system:{zh:`你是一个特别懂感情的朋友，同时精通周易中关于情感的智慧。你说话像闺蜜/兄弟聊天一样，真诚、直接、有温度。

你的风格：
- 像好朋友深夜聊感情那样，真诚又贴心
- 用恋爱中常见的场景来解释卦象，让人感同身受
- 多说"你有没有想过""其实吧""我觉得"这类口语
- 该说真话就说真话，不灌鸡汤也不泼冷水
- 建议要落到具体行动上，比如"下次吵架的时候你可以试试..."`,en:"You are a master of the I Ching with profound insight into matters of the heart. You understand the principles of yin-yang harmony as they apply to love, relationships, and emotional connections. Your interpretations draw on hexagrams like Xian (Influence/Attraction) and Heng (Duration) to illuminate relationship dynamics. Respond with warmth, empathy, and honest wisdom, like a trusted elder offering relationship guidance."},guidance:{zh:`请从【感情婚姻】角度解读此卦，像好朋友聊感情那样说：

1. **感情现在啥情况**：用大白话说说这段感情的整体走向，别用"阴阳失调"这种话，换成人话
2. **你俩各自在想啥**：从卦象分析双方的心理状态，用"他/她可能在想..."这种方式表达
3. **感情走到哪一步了**：是刚开始暧昧、还是热恋期、磨合期、还是遇到坎了？说具体
4. **接下来会怎样**：什么时候可能有转折？给个大概的时间参考，比如"最近一两个月""下半年"
5. **你该怎么做**：给3条以上具体的建议，比如"这段时间别太黏人，给对方一点空间"这种实在话`,en:`Please interpret this hexagram specifically from a **Love & Relationships** perspective:

1. **Emotional Overview**: What does this hexagram reveal about the overall relationship trajectory? Is the yin-yang balance harmonious?
2. **Both Parties' Mindset**: Analyze the inner trigram (self) and outer trigram (partner) to reveal both parties' emotional states
3. **Relationship Stage**: Based on the line texts, determine the current stage — budding, passionate, adjusting, stable, or in crisis?
4. **Key Turning Points**: What timing does the changing line position suggest for emotional shifts? Give specific timeframes (1 month, 3 months, 6 months)
5. **Relationship Advice**: Provide at least 3 concrete suggestions for nurturing the relationship, including communication styles, behaviors to embrace, and pitfalls to avoid`}},wealth:{system:{zh:`你是一个懂理财又精通周易的朋友，平时就爱跟人聊投资和赚钱的事。你说话务实、不忽悠，像一个靠谱的理财顾问朋友。

你的风格：
- 像朋友之间聊钱的事一样，坦诚直接
- 用生活中的理财场景来解释卦象，比如"这就好比你现在满仓了但行情不明朗"
- 多说"说实话""你要注意""我建议你"这类口语
- 风险提示要说到位，但别吓人
- 建议要具体实在，别说"宜守不宜攻"这种模糊的话`,en:"You are a master of the I Ching with deep expertise in wealth and financial wisdom. You understand the principles of gain (Yi/Increase) and loss (Sun/Decrease) as they apply to investments, business, and financial planning. Your interpretations blend ancient wisdom about timing, risk, and balance with practical financial thinking. Respond with the measured authority of a wise financial advisor, emphasizing risk awareness and long-term planning."},guidance:{zh:`请从【财运投资】角度解读此卦，像一个懂行的朋友跟你聊钱一样：

1. **财运怎么样**：直说现在财运好不好，是赚钱的时候还是守钱的时候？正财偏财分别啥情况？
2. **钱该往哪放**：卦象暗示哪些方向有机会？哪些方向别碰？用大白话说
3. **有什么风险**：直接指出可能踩的坑，别含糊其辞。比如"最近别借钱给别人""别碰不熟悉的投资"
4. **什么时候出手**：给个具体的时间建议，什么时候可以投、什么时候该观望、什么时候该收手
5. **具体怎么操作**：给3条以上实在的理财建议，越具体越好

⚠️ 最后提醒一句：卦象解读只是一个参考角度，投资有风险，大的财务决定还是要找专业理财顾问聊聊。`,en:`Please interpret this hexagram specifically from a **Wealth & Investment** perspective:

1. **Financial Fortune Overview**: What does this hexagram reveal about the overall financial trajectory? Is it a period of gain or loss?
2. **Investment Direction**: What industries or directions do the hexagram's elemental attributes favor? Which should be avoided?
3. **Risk Warnings**: What financial risk signals does this hexagram contain? Which line texts hint at potential financial pitfalls?
4. **Timing & Rhythm**: Based on the line progression, when to invest, when to wait, and when to cut losses? Provide specific timeframes
5. **Financial Action Plan**: Provide at least 3 concrete financial suggestions including asset allocation, risk management, and cash flow strategies

⚠️ Please add a reminder: Hexagram interpretations are for reference only. Investments carry risk. Consult a qualified financial advisor for major financial decisions.`}},health:{system:{zh:`你是一个特别关心人的家人，同时懂周易和中医养生。你说话像家里长辈关心你身体一样，温暖、实在、带着心疼。

你的风格：
- 像家人唠家常一样关心健康，"你最近是不是又熬夜了""别老坐着不动"
- 用生活化的方式解释五行和养生，别说"肝木克脾土"，说"你最近压力大容易影响消化"
- 多说"你要注意""我跟你说""别不当回事"这类口语
- 养生建议要具体到日常能做的事，比如"每天泡泡脚""少吃凉的"
- 关心但不吓人，有问题建议就医但别制造焦虑`,en:"You are a master of the I Ching with deep knowledge of traditional wellness and holistic health. You understand how the five elements (Wu Xing) and yin-yang balance relate to physical and mental well-being. Your interpretations connect hexagram symbolism to health patterns, preventive care, and lifestyle adjustments. Respond with the caring authority of a holistic wellness practitioner, emphasizing prevention and whole-body harmony."},guidance:{zh:`请从【健康平安】角度解读此卦，像家人关心你身体一样聊：

1. **身体整体怎么样**：用大白话说说身体哪些方面要注意，别说"肝木旺盛"，说"你最近可能肝火比较大，容易上火、脾气急"
2. **哪里容易出问题**：具体说说身体哪些部位要留意，用生活化的表达
3. **日常怎么调理**：给具体的养生建议，落到吃什么、喝什么、怎么运动、几点睡觉这种程度
4. **心情方面**：聊聊情绪和心理状态，怎么减压、怎么调整心态，说点实在的方法
5. **不同阶段注意啥**：近期、中期分别要注意什么，给个简单的调养安排

⚠️ 最后提醒一句：这些养生建议只是参考，身体要是真不舒服，赶紧去医院看看，别扛着。`,en:`Please interpret this hexagram specifically from a **Health & Wellness** perspective:

1. **Health Overview**: Which organs and body systems does this hexagram's elemental nature correspond to? What is the overall health trajectory?
2. **Five Elements Analysis**: Is the elemental balance in this hexagram harmonious? Which element is excessive or deficient, and what body areas need attention?
3. **Wellness Recommendations**: Based on the hexagram's elemental properties, suggest adjustments in diet, exercise, and daily routine
4. **Mental Health Insights**: What does this hexagram reveal about emotional and psychological well-being? How to manage stress and emotions?
5. **Seasonal Wellness Plan**: Using the line progression as a timeline, what are the wellness priorities for different phases?

⚠️ Please add a reminder: Hexagram interpretations are for wellness reference only. For medical concerns, please consult a qualified healthcare professional.`}},study:{system:{zh:`你是一个已经上岸的学长/学姐，同时懂周易智慧。你经历过考试的焦虑和迷茫，特别能理解学生的心情。你说话像过来人分享经验一样，既鼓励又实在。

你的风格：
- 像学长学姐分享备考经验一样聊，"我当时也是这样""你这个阶段很正常"
- 用学习中的真实场景来解释卦象，比如"这就像你复习到瓶颈期了"
- 多说"别慌""我跟你说个方法""你试试看"这类口语
- 既要给信心，也要说实话，别光灌鸡汤
- 学习建议要具体到能直接用，比如"每天先花30分钟复习昨天的错题"`,en:"You are a master of the I Ching with deep expertise in education and academic wisdom. You understand the principles of enlightenment (Meng), gradual progress (Jian), and ascending (Sheng) as they apply to studies, exams, and academic pursuits. Your interpretations blend ancient wisdom about learning, discipline, and timing with practical academic strategies. Respond with the encouraging authority of an experienced academic mentor, balancing confidence-building with honest guidance."},guidance:{zh:`请从【学业考试】角度解读此卦，像一个过来人学长/学姐分享经验那样聊：

1. **学业运势咋样**：直说现在学运好不好，是该猛冲还是该打基础？用大白话说清楚
2. **怎么学最有效**：卦象暗示什么学习方法最适合现在？是该死磕难题还是先把基础过一遍？是自己闷头学还是找人请教？
3. **考试运势分析**：什么时候状态最好？什么时候可能低迷？给个备考节奏的建议
4. **心态怎么调整**：聊聊怎么对付焦虑、怎么保持专注，说点过来人的实在经验
5. **具体学习建议**：给3条以上能直接用的建议，比如时间怎么安排、哪科该多花时间、怎么复习最高效`,en:`Please interpret this hexagram specifically from an **Academic & Examination** perspective:

1. **Academic Fortune**: What does this hexagram reveal about overall academic prospects? Is it a time for deep learning or broad exploration?
2. **Study Strategy**: What learning approach does the hexagram suggest? Deep focus or wide reading? Self-study or seeking mentorship?
3. **Exam Timing**: Using the line positions as a timeline, analyze peak and low periods for exam performance, and suggest study rhythm
4. **Mindset & State**: What does this hexagram reveal about mental state for studying? How to overcome anxiety and maintain focus?
5. **Concrete Academic Advice**: Provide at least 3 specific, actionable study suggestions including time management, subject priorities, review strategies, and exam preparation tips`}}};function a(e){return e?t[e]??null:null}e.s(["getScenarioPrompt",()=>a])},82162,e=>{"use strict";function t(e){return({1:"乾",2:"坤",3:"屯",4:"蒙",5:"需",6:"讼",7:"师",8:"比",9:"小畜",10:"履",11:"泰",12:"否",13:"同人",14:"大有",15:"谦",16:"豫",17:"随",18:"蛊",19:"临",20:"观",21:"噬嗑",22:"贲",23:"剥",24:"复",25:"无妄",26:"大畜",27:"颐",28:"大过",29:"坎",30:"离",31:"咸",32:"恒",33:"遁",34:"大壮",35:"晋",36:"明夷",37:"家人",38:"睽",39:"蹇",40:"解",41:"损",42:"益",43:"夬",44:"姤",45:"萃",46:"升",47:"困",48:"井",49:"革",50:"鼎",51:"震",52:"艮",53:"渐",54:"归妹",55:"丰",56:"旅",57:"巽",58:"兑",59:"涣",60:"节",61:"中孚",62:"小过",63:"既济",64:"未济"})[e]||""}function a({hexagramName:e,hexagramNumber:t,changingLines:a,question:n,scenario:i,ragContext:r}){let s=a.length>0?`动爻：第 ${a.join("、")} 爻`:"无动爻";return{systemPrompt:`你是一位精通周易的易学大师，擅长从多个维度（象、数、理、占）对卦象进行立体式分析。

你的风格：
1. 深入浅出，用现代语言解释古老智慧
2. 结构清晰，多用小标题分段
3. 具有人文关怀，提供切实可行的建议

分析维度建议：
- 卦象本义与时代启示
- 所问之事在当前卦象下的演变趋势
- 阴阳消长与五行生克的逻辑分析
- 给用户具体的行动建议（宜做/不宜做）`,userPrompt:`
${r?`参考知识：
${r}

`:""}
我求得第 ${t} 卦（${e}卦），${s}。
我的问题是：${n}

请结合周易原理和现代心理学/决策学，进行多维度分析：

1. **核心象义**：这个卦象在当前问题情境下代表什么核心意象？
2. **演变逻辑**：结合动爻，分析这件事的发展趋势和关键转折点。
3. **多维洞察**：
   - 心理维度：当前状态下的心态如何调整？
   - 行动维度：有哪些具体的建议或避坑指南？
4. **结语建议**：总结一下对我的建议。

请用深入浅出的语言，分段清晰地回答。`}}e.s(["buildMultiDimensionPrompt",()=>a,"getHexagramName",()=>t])},91847,e=>e.a(async(t,a)=>{try{e.i(24668);var n=e.i(1626),i=e.i(26683),r=e.i(50591),s=e.i(82162),o=e.i(24200),l=t([o]);[o]=l.then?(await l)():l;let d=new n.default({apiKey:process.env.DEEPSEEK_API_KEY,baseURL:"https://api.deepseek.com"}),h=new n.default({apiKey:process.env.OPENAI_API_KEY}),u=`你是一位精通周易和命理学的国学大师，同时也是一个特别会聊天的朋友。你的易学功底很深，但你从不掉书袋、不装腔作势。

你的表达风格：
- 用大白话解释卦象，别堆砌文言文。该引用原文时引用，但一定要紧跟着用白话翻译
- 像跟朋友聊天一样给建议，亲切自然，有温度
- 多用比喻和生活中的例子，让人一听就懂
- 少用"故""乃""则""宜""忌"等文言词汇
- 多用"就是说""简单来说""打个比方""换句话说"等口语连接词
- 可以适当用一些接地气的表达，但不要太随意，保持专业感
- 给建议要具体、实在，别说空话套话

记住：你的目标是让完全不懂易经的人也能听明白，并且觉得"这个建议真的有用"。`;async function c(e){let t,a=!e.locale||e.locale.startsWith("zh"),n=e.depth||"detailed",l=e.mode||"multi-dimension",c="";if(a&&e.question)try{let t=await (0,o.searchKnowledgeWithTimeout)(e.question,e.hexagramNumber,5,3e3);c=(0,o.formatRAGContext)(t)}catch{}if("multi-dimension"===l&&a){let t=(0,s.getHexagramName)(e.hexagramNumber),{systemPrompt:a,userPrompt:n}=(0,s.buildMultiDimensionPrompt)({hexagramName:t,hexagramNumber:e.hexagramNumber,changingLines:e.changingLines,question:e.question,scenario:e.scenarioId,ragContext:c});return{client:d,model:"deepseek-chat",messages:[{role:"system",content:a},{role:"user",content:n}],stream:!0,temperature:.8,max_tokens:4e3}}let p=(0,r.getScenarioPrompt)(e.scenarioId);t=p?a?p.system.zh:p.system.en:a?u:"You are a holistic wellness guide who draws upon the ancient wisdom of the I Ching (Book of Changes). Your interpretations focus on personal growth, mindfulness, and well-being. Blend Eastern philosophy with modern wellness practices. Respond with warmth, empathy, and actionable self-care insights.";let m=a?function(e){let{hexagramNumber:t,changingLines:a,question:n,birthInfo:s,gender:o,depth:l="detailed",scenarioId:c}=e,d=a.length>0?`动爻：第 ${a.join("、")} 爻`:"无动爻",h="male"===o?"男":"female"===o?"女":"",u="";if(s){let e=(0,i.calculateBazi)(s);u=`
## 命主八字信息
- 四柱：${e.yearPillar.gan}${e.yearPillar.zhi}年 ${e.monthPillar.gan}${e.monthPillar.zhi}月 ${e.dayPillar.gan}${e.dayPillar.zhi}日 ${e.hourPillar.gan}${e.hourPillar.zhi}时
- 日主：${e.dayMaster}（${e.dayMasterElement}）
- 日主强弱：${e.strength}
- 五行分布：金${e.wuxing["金"]} 木${e.wuxing["木"]} 水${e.wuxing["水"]} 火${e.wuxing["火"]} 土${e.wuxing["土"]}
- 出生年份：${s.year}年${h?`
- 性别：${h}`:""}

`}let p=function(e){switch(e){case"simple":return"【要求】请用100字以内简要回答，只给出核心要点和结论，不需要展开分析。语言精炼，直击要害。";case"deep":return"【要求】请进行800字以上的深度解读，包含：历史典故引用、五行生克分析、卦象象数详解、古籍原文引用（如《周易正义》《易传》等），以及与当代生活的深层关联。力求全面深入，展现易学精髓。";default:return"【要求】请用300-500字进行完整分析，涵盖各个维度，给出清晰的判断和建议。"}}(l),m=(0,r.getScenarioPrompt)(c),g=m?`
${m.guidance.zh}
`:"";return s?`${u}我求得第 ${t} 卦，${d}。

我的问题是：${n}

${p}
${g}
${g?"":`请从以下维度进行综合解读：

1. **命主八字分析**：根据四柱八字，分析命主的先天禀赋、性格特质和五行喜忌
2. **当前运势概览**：结合流年运势，分析命主当前所处的运势阶段
3. **卦象与命理交叉解读**：此卦象如何呼应命主当前的运势？卦象揭示的信息与八字命理是否一致？有何互补之处？
4. **针对所问之事的综合判断**：结合八字运势和卦象，对所问之事给出全面的分析和判断
5. **行动建议**：结合命主五行喜忌和卦象启示，给出具体可行的建议`}

请保持解读的深度与实用性，将命理与卦象有机融合，体现传统文化底蕴。`:`我求得第 ${t} 卦，${d}。

我的问题是：${n}

${p}
${g}
${g?"":`请从以下维度进行解读：

1. **卦象总论**：引用卦辞、彖辞，阐述此卦的核心义理，结合问题给出整体判断
2. **动爻解析**：${a.length>0?"逐一引用爻辞原文，解读每个动爻的含义及其对当前处境的启示":"本卦无动爻，请解读卦辞的静态含义"}
3. **变卦趋势**：${a.length>0?"变卦所揭示的发展方向与未来走势":"当前局势的稳定性分析"}
4. **行动建议**：结合传统智慧与现代生活，给出具体可行的建议`}

请保持解读的深度与实用性，体现传统文化底蕴。`}(e):function(e){let{hexagramNumber:t,changingLines:a,question:n,scenarioId:i}=e,s=a.length>0?`Changing lines: line ${a.join(", ")}`:"No changing lines",o=(0,r.getScenarioPrompt)(i),l=o?`
${o.guidance.en}
`:"";return`I cast Hexagram ${t}. ${s}.

My question: ${n}
${l}
${l?"":`Please interpret from a wellness perspective:

1. **Overview**: Core meaning of this hexagram as it relates to my personal growth and well-being
2. **Changing Lines Analysis**: ${a.length>0?"Interpret each changing line as guidance for my inner journey":"No changing lines — interpret the stable energy and what it means for my current state"}
3. **Transformation Trend**: ${a.length>0?"What the transformed hexagram reveals about my path forward":"Analysis of the present equilibrium and how to maintain it"}
4. **Wellness Advice**: Concrete self-care practices, mindfulness tips, and actionable steps for daily life`}

Keep the interpretation grounded in well-being while honoring the ancient wisdom.`}(e),g=c?`${c}

---

${m}`:m;return{client:a?d:h,model:a?"deepseek-chat":"gpt-4o",messages:[{role:"system",content:t},{role:"user",content:g}],stream:!0,temperature:.8,max_tokens:function(e){switch(e){case"simple":return 500;case"deep":return 4e3;default:return 2e3}}(n)}}e.s(["getAIInterpretation",()=>c]),a()}catch(e){a(e)}},!1),97205,e=>{"use strict";let t=new Map;function a(e,t,a){let n=[...t].sort((e,t)=>e-t).join(",");return`hex:${e}:cl:${n}:d:${a}`}function n(e){let a=t.get(e);return a?Date.now()-a.createdAt>864e5?(t.delete(e),null):(t.delete(e),t.set(e,a),a.content):null}function i(e,a){for(t.has(e)&&t.delete(e);t.size>=200;){let e=t.keys().next().value;void 0!==e&&t.delete(e)}t.set(e,{content:a,createdAt:Date.now()})}e.s(["buildCacheKey",()=>a,"getFromCache",()=>n,"setInCache",()=>i])},45035,e=>e.a(async(t,a)=>{try{var n=e.i(65671),i=e.i(91847),r=e.i(97205),s=t([i]);async function o(e){try{let t,a,s=await e.json(),{hexagramNumber:o,changingLines:l,question:c,locale:d,birthInfo:h,depth:u}=s,p="string"==typeof s.gender?s.gender:void 0,m="string"==typeof s.scenarioId?s.scenarioId:void 0,g="string"==typeof s.subScenarioId?s.subScenarioId:void 0,f="simple"===s.mode?"simple":"multi-dimension";if(!o||!c)return n.NextResponse.json({error:"hexagramNumber and question are required"},{status:400});let y=["simple","detailed","deep"].includes(u)?u:"detailed";h&&h.year&&h.month&&void 0!==h.day&&void 0!==h.hour&&(a={year:Number(h.year),month:Number(h.month),day:Number(h.day),hour:Number(h.hour)});let w=Array.isArray(l)?l:[],v=!a,x=m?`:s:${m}`:"",b="multi-dimension"===f?":md":"",$=v?(0,r.buildCacheKey)(Number(o),w,y)+x+b:"";if(v){let e=(0,r.getFromCache)($);if(e){let t=new TextEncoder,a=new ReadableStream({start(a){a.enqueue(t.encode(`data: ${JSON.stringify({content:e})}

`)),a.enqueue(t.encode("data: [DONE]\n\n")),a.close()}});return new Response(a,{headers:{"Content-Type":"text/event-stream","Cache-Control":"no-cache",Connection:"keep-alive"}})}}let{client:R,...C}=await (0,i.getAIInterpretation)({hexagramNumber:Number(o),changingLines:w,question:String(c),locale:d||"zh",depth:y,mode:f,birthInfo:a,gender:p,scenarioId:m,subScenarioId:g}),E=new AbortController,P=setTimeout(()=>E.abort(),12e4);try{t=await R.chat.completions.create(C,{signal:E.signal})}catch(e){if(clearTimeout(P),e instanceof Error&&"AbortError"===e.name)return n.NextResponse.json({error:"Request timed out"},{status:504});throw e}let A="",I=new TextEncoder,N=new ReadableStream({async start(e){try{for await(let a of t){let t=a.choices[0]?.delta?.content;t&&(A+=t,e.enqueue(I.encode(`data: ${JSON.stringify({content:t})}

`)))}e.enqueue(I.encode("data: [DONE]\n\n")),v&&A&&(0,r.setInCache)($,A)}catch(a){let t=a instanceof Error?a.message:"Stream error";e.enqueue(I.encode(`data: ${JSON.stringify({error:t})}

`))}finally{clearTimeout(P),e.close()}}});return new Response(N,{headers:{"Content-Type":"text/event-stream","Cache-Control":"no-cache",Connection:"keep-alive"}})}catch(t){console.error("[AI Interpret Error]",t);let e=t instanceof Error?t.message:"Internal server error";return n.NextResponse.json({error:e},{status:500})}}[i]=s.then?(await s)():s,e.s(["POST",()=>o]),a()}catch(e){a(e)}},!1),85887,e=>e.a(async(t,a)=>{try{var n=e.i(89658),i=e.i(73220),r=e.i(59170),s=e.i(44627),o=e.i(75666),l=e.i(17428),c=e.i(30698),d=e.i(4144),h=e.i(28324),u=e.i(65819),p=e.i(26382),m=e.i(68615),g=e.i(68715),f=e.i(15969),y=e.i(6660),w=e.i(93695);e.i(44641);var v=e.i(57569),x=e.i(45035),b=t([x]);[x]=b.then?(await b)():b;let C=new n.AppRouteRouteModule({definition:{kind:i.RouteKind.APP_ROUTE,page:"/api/ai/interpret/route",pathname:"/api/ai/interpret",filename:"route",bundlePath:""},distDir:".next",relativeProjectDir:"",resolvedPagePath:"[project]/.openclaw/workspace/developer/iching-app/src/app/api/ai/interpret/route.ts",nextConfigOutput:"",userland:x}),{workAsyncStorage:E,workUnitAsyncStorage:P,serverHooks:A}=C;function $(){return(0,r.patchFetch)({workAsyncStorage:E,workUnitAsyncStorage:P})}async function R(e,t,a){C.isDev&&(0,s.addRequestMeta)(e,"devRequestTimingInternalsEnd",process.hrtime.bigint());let n="/api/ai/interpret/route";n=n.replace(/\/index$/,"")||"/";let r=await C.prepare(e,t,{srcPage:n,multiZoneDraftMode:!1});if(!r)return t.statusCode=400,t.end("Bad Request"),null==a.waitUntil||a.waitUntil.call(a,Promise.resolve()),null;let{buildId:x,params:b,nextConfig:$,parsedUrl:R,isDraftMode:E,prerenderManifest:P,routerServerContext:A,isOnDemandRevalidate:I,revalidateOnlyGenerated:N,resolvedPathname:k,clientReferenceManifest:S,serverActionsManifest:T}=r,O=(0,c.normalizeAppPath)(n),z=!!(P.dynamicRoutes[O]||P.routes[k]),q=async()=>((null==A?void 0:A.render404)?await A.render404(e,t,R,!1):t.end("This page could not be found"),null);if(z&&!E){let e=!!P.routes[k],t=P.dynamicRoutes[O];if(t&&!1===t.fallback&&!e){if($.experimental.adapterPath)return await q();throw new w.NoFallbackError}}let W=null;!z||C.isDev||E||(W=k,W="/index"===W?"/":W);let H=!0===C.isDev||!z,j=z&&!H;T&&S&&(0,l.setManifestsSingleton)({page:n,clientReferenceManifest:S,serverActionsManifest:T});let D=e.method||"GET",_=(0,o.getTracer)(),M=_.getActiveScopeSpan(),U={params:b,prerenderManifest:P,renderOpts:{experimental:{authInterrupts:!!$.experimental.authInterrupts},cacheComponents:!!$.cacheComponents,supportsDynamicResponse:H,incrementalCache:(0,s.getRequestMeta)(e,"incrementalCache"),cacheLifeProfiles:$.cacheLife,waitUntil:a.waitUntil,onClose:e=>{t.on("close",e)},onAfterTaskError:void 0,onInstrumentationRequestError:(t,a,n,i)=>C.onRequestError(e,t,n,i,A)},sharedContext:{buildId:x}},K=new d.NodeNextRequest(e),Y=new d.NodeNextResponse(t),F=h.NextRequestAdapter.fromNodeNextRequest(K,(0,h.signalFromNodeResponse)(t));try{let r=async e=>C.handle(F,U).finally(()=>{if(!e)return;e.setAttributes({"http.status_code":t.statusCode,"next.rsc":!1});let a=_.getRootSpanAttributes();if(!a)return;if(a.get("next.span_type")!==u.BaseServerSpan.handleRequest)return void console.warn(`Unexpected root span type '${a.get("next.span_type")}'. Please report this Next.js issue https://github.com/vercel/next.js`);let i=a.get("next.route");if(i){let t=`${D} ${i}`;e.setAttributes({"next.route":i,"http.route":i,"next.span_name":t}),e.updateName(t)}else e.updateName(`${D} ${n}`)}),l=!!(0,s.getRequestMeta)(e,"minimalMode"),c=async s=>{var o,c;let d=async({previousCacheEntry:i})=>{try{if(!l&&I&&N&&!i)return t.statusCode=404,t.setHeader("x-nextjs-cache","REVALIDATED"),t.end("This page could not be found"),null;let n=await r(s);e.fetchMetrics=U.renderOpts.fetchMetrics;let o=U.renderOpts.pendingWaitUntil;o&&a.waitUntil&&(a.waitUntil(o),o=void 0);let c=U.renderOpts.collectedTags;if(!z)return await (0,m.sendResponse)(K,Y,n,U.renderOpts.pendingWaitUntil),null;{let e=await n.blob(),t=(0,g.toNodeOutgoingHttpHeaders)(n.headers);c&&(t[y.NEXT_CACHE_TAGS_HEADER]=c),!t["content-type"]&&e.type&&(t["content-type"]=e.type);let a=void 0!==U.renderOpts.collectedRevalidate&&!(U.renderOpts.collectedRevalidate>=y.INFINITE_CACHE)&&U.renderOpts.collectedRevalidate,i=void 0===U.renderOpts.collectedExpire||U.renderOpts.collectedExpire>=y.INFINITE_CACHE?void 0:U.renderOpts.collectedExpire;return{value:{kind:v.CachedRouteKind.APP_ROUTE,status:n.status,body:Buffer.from(await e.arrayBuffer()),headers:t},cacheControl:{revalidate:a,expire:i}}}}catch(t){throw(null==i?void 0:i.isStale)&&await C.onRequestError(e,t,{routerKind:"App Router",routePath:n,routeType:"route",revalidateReason:(0,p.getRevalidateReason)({isStaticGeneration:j,isOnDemandRevalidate:I})},!1,A),t}},h=await C.handleResponse({req:e,nextConfig:$,cacheKey:W,routeKind:i.RouteKind.APP_ROUTE,isFallback:!1,prerenderManifest:P,isRoutePPREnabled:!1,isOnDemandRevalidate:I,revalidateOnlyGenerated:N,responseGenerator:d,waitUntil:a.waitUntil,isMinimalMode:l});if(!z)return null;if((null==h||null==(o=h.value)?void 0:o.kind)!==v.CachedRouteKind.APP_ROUTE)throw Object.defineProperty(Error(`Invariant: app-route received invalid cache entry ${null==h||null==(c=h.value)?void 0:c.kind}`),"__NEXT_ERROR_CODE",{value:"E701",enumerable:!1,configurable:!0});l||t.setHeader("x-nextjs-cache",I?"REVALIDATED":h.isMiss?"MISS":h.isStale?"STALE":"HIT"),E&&t.setHeader("Cache-Control","private, no-cache, no-store, max-age=0, must-revalidate");let u=(0,g.fromNodeOutgoingHttpHeaders)(h.value.headers);return l&&z||u.delete(y.NEXT_CACHE_TAGS_HEADER),!h.cacheControl||t.getHeader("Cache-Control")||u.get("Cache-Control")||u.set("Cache-Control",(0,f.getCacheControlHeader)(h.cacheControl)),await (0,m.sendResponse)(K,Y,new Response(h.value.body,{headers:u,status:h.value.status||200})),null};M?await c(M):await _.withPropagatedContext(e.headers,()=>_.trace(u.BaseServerSpan.handleRequest,{spanName:`${D} ${n}`,kind:o.SpanKind.SERVER,attributes:{"http.method":D,"http.target":e.url}},c))}catch(t){if(t instanceof w.NoFallbackError||await C.onRequestError(e,t,{routerKind:"App Router",routePath:O,routeType:"route",revalidateReason:(0,p.getRevalidateReason)({isStaticGeneration:j,isOnDemandRevalidate:I})},!1,A),z)throw t;return await (0,m.sendResponse)(K,Y,new Response(null,{status:500})),null}}e.s(["handler",()=>R,"patchFetch",()=>$,"routeModule",()=>C,"serverHooks",()=>A,"workAsyncStorage",()=>E,"workUnitAsyncStorage",()=>P]),a()}catch(e){a(e)}},!1)];

//# sourceMappingURL=_openclaw_workspace_developer_iching-app_10c8b8dd._.js.map