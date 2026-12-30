import type { Skill } from "./types";

const STAMP = "2026-03-20T00:00:00.000Z";

function skill(
  slug: string,
  title: string,
  description: string,
  tags: string[],
  body: string,
): Skill {
  return {
    slug,
    title,
    description,
    body: body.trim(),
    tags,
    updatedAt: STAMP,
    dirty: false,
    source: "github",
  };
}

const sharedRepo = `目标仓库是用户正在工作的那个 git 根，不是技能匣，也不是 elemental-agent 仓库，除非用户明确指着它。先看仓库里实际有什么。证据不够就停下来问。不要编造提交、指标或反馈。结果写回当前仓库：先读已有文件再增补，不要整份覆盖。没有存放约定时，默认写到：

- \`.agents/skills/design-principles/SKILL.md\`
- \`.agents/skills/project-goals/SKILL.md\`
- \`.agents/skills/empirical-research/SKILL.md\`

写完先给用户确认。用户改过的措辞才算正文。确认前不要拿草稿去挡需求，也不要开始写功能代码。`;

export const corpus: Skill[] = [
  skill(
    "anti-slop",
    "去 AI 味",
    "当用户要做落地页、仪表盘、品牌页，或说界面太像模板、去 AI 味、AI slop、generic 时使用。不要用于游戏玩法、接口、登录，也不要代替已有设计系统。",
    ["界面", "设计"],
    `在用户点名「去 AI 味」，或明确要做落地页、仪表盘、品牌页、说这页太像模板时使用。用户要的是修 bug、改接口、做游戏玩法时，不要用它来代替实现。

来源：2026-12 流传的 “No more AI slop” 十条公开仓库。这是一套原创流程，不复制那些仓库，也不安装它们。出处见文末。

这份技能只管具体意图和是否趋同。颜色、字体、组件库、动效时长如果项目里已经有设计系统，用那一套。没有设计系统时，先把方向写成 token，再写组件。不要为了「看起来不通用」再引入第二套组件库。

## AI 味是什么

模型会往训练分布的中心采样。没有具体简报时，落地页和仪表盘会长得一样。只禁某个颜色或某款字体，中心会挪到下一个默认值（Space Grotesk、米色编辑风、颗粒噪点加大字），那仍然是 AI 味。「反 AI 味审美」本身也是一个新的中心，不要往那边推。

做法：先写清这一页到底要什么，再修最深的那一层。

## 选一个模式，不要混用

| 模式 | 什么时候 | 做什么 |
| --- | --- | --- |
| **A 简报** | 要新做界面，而且没有方向 | 填五个轴，再动手 |
| **B 自查** | 已有界面，或「做得不那么通用」 | 自查。含糊时默认用这个 |
| **C 做实** | 结构已经认可，只是「还是平 / 再深一点」 | 只补缺内容的区块 |

随手要个草图（「先给我个大概」）：跳过追问，说清你假定了什么，然后做。

对外的正式页面走完模式 A 的五个轴。内部仪表盘只填任务、主张、证据。一次性试验可以走短路径。

## 模式 A — 先定方向，再画像素

能从用户原话里填的就填，标出哪些是假定，不要为了凑问卷停住。用一小段把这五个轴复述出来，然后把方向写成 token，再写组件。

1. **任务** — 这一页要完成的那一件事。页面结束在这个动作上。
2. **主张** — 一句竞争对手贴不走的话。不是「构建 X 的未来」。
3. **证据** — 一个真东西：真实界面状态、有来源的数字、有名字的原话。没有就用和这个产品绑在一起、并且标明是占位的替身。不要假指标、假 logo 墙、假评价。
4. **方向** — 一种材质或气氛（纸、墨、仪表、夜市）。相对这个品类的默认样子，只在一到两个轴上离开：表面、色彩、字体、密度、圆角、图像、布局、动效、控件。
5. **避开** — 这个产品明确不要的一两个样子。

## 模式 B — 先修最深的一层

按文末「趋同目录」。修复顺序是概念 → 结构 → 外观。配色很特别、标题是空话，仍然是 AI 味。字体普通、但主张具体、截图是真的，不是 AI 味，只是视觉上平。

一个真问题胜过五个勉强的。可以说「这页没有 AI 味」。说清你修的是哪一层、为什么。

输出：

| 层 | 模式 | 证据 | 最小改法 |
| --- | --- | --- | --- |

结论三选一：

- **PASS** — 概念没破，结构对得上任务。
- **REVISE** — 先改最深的那一处，不要先换颜色。
- **ESCALATE** — 产品事实不存在（编造的内容、没有真实任务）。停下来，说缺什么内容。

然后过底线：正文对比度、看得见的焦点、键盘能到、遵守减弱动效、文字不被裁切、大约 390px 宽不横滑，以及空、加载、错误状态。

## 模式 C — 做实，不加装饰

盘点每个区块。把只有图标、标题、一句话的那些排出来，补成一个真实例子、一种状态或一条约束。不要加光斑、logo 墙、第二种强调色，或再来一组卡片。

## 不同表面

按页的类型读文末「表面规则」。短则：

- **落地页** — 先写第一句再排版；区块不要重复同一组卡片；手机导航要短；一个主动作。
- **仪表盘** — 这是软件，不是广告。导航稳定。没有假指标排、没有装饰图表、主动作不能藏起来。
- **品牌页** — 主题决定材质，不决定栏目。用真实内容。不要每节一个眉题，不要标题里单出一个彩虹词。
- **组件** — 一个控件一件事，带真实状态（空闲、进行中、失败、空、待确认）。
- **动效** — 只在它解释变化时才动。进入用 ease-out，离开更快，能被打断，只动透明度和变换。其余删掉。

## 做完的标准

- 五个轴能在界面里看出来，或者假定被写明了。
- 最深的那处 AI 味已经改掉，或者明确说没有。
- 手机和桌面都能看到任务本身，而不是一张被裁掉的主视觉。

## 附：趋同目录

自查时用这些编号。页面上真有，才标。修最深的那一层。这些是「大家长得一样」的迹象，不是审美排名。简报明确要某种样子时，它可以是对的。

### C — 概念（先修）

| 编号 | 迹象 | 改法 |
| --- | --- | --- |
| C1 | 标题换一家公司也能用（「构建工作的未来」） | 写成只有这个产品能说的一句 |
| C2 | 动词空转：解锁、提升、无缝、赋能、下一代，后面没有对象 | 写出对象和结果 |
| C3 | 栏目是因为落地页都有：功能、logo、评价、价格、FAQ，但没什么可说 | 从任务长出栏目，其余删掉 |
| C4 | 「产品」是一块渐变、一个设备外框或一张假图 | 展示这个东西的一个真实状态 |
| C5 | 没有立场，谁看了都同意 | 写一个立场，包括不给谁用 |
| C6 | 假具体：编出来的指标、没有名字的引言、并不存在的客户 logo | 删掉，或标明这是占位 |
| C7 | 只有成功路径，没有空、加载、错误、禁用、无权限 | 做用户真正会遇到的状态 |

概念层是破的，这一轮就不要花在颜色上。

### S — 结构（其次）

| 编号 | 迹象 | 改法 |
| --- | --- | --- |
| S1 | 标准 SaaS 首屏：眉题、大标题、副文、两个按钮、一张后台截图 | 一个主张、一个动作、一条证据 |
| S2 | 三张一样的功能卡：图标、标题、一句话 | 按真实优先级做成不等的结构 |
| S3 | 「深受信赖」的 logo 墙，和这些品牌没有关系 | 删掉，或留一个有名字的证据 |
| S4 | 并不存在的人的评价轮播 | 一条真实引言，或没有 |
| S5 | 一格格都在说同一类事的便当布局 | 分出主区域和辅助区域 |
| S6 | 每一节都是同样的节奏、同样的卡片 | 内容不同，结构就不同 |
| S7 | 仪表盘：通用侧栏（首页、分析、设置）再加一个首屏 | 导航对应真实任务。工具里不要营销首屏 |
| S8 | 四个一样的指标卡，数字是为了填满这一排 | 只留会改变决定的数，否则不要 |
| S9 | 图表是装饰 | 图表要回答这一屏的问题；表格更好扫就用表格 |

### V — 外观（最后）

| 编号 | 迹象 | 改法 |
| --- | --- | --- |
| V1 | 紫 / 靛蓝渐变当品牌，只是因为它是默认 | 用方向轴里的那套颜色，写成 token |
| V2 | 没有字号层级，一种大小、一种粗细 | 分出标题、正文、辅助信息 |
| V3 | 标题用渐变填充 | 颜色用在主张上，不要填在字母里 |
| V4 | 父子表面用同一个大圆角 | 外圆角 = 内圆角 + 内边距 |
| V5 | 每块都盖一个一样的线框图标 | 图标只在需要区分时出现 |
| V6 | 每张卡都有投影 | 一根细边，或全站共用一种阴影 |
| V7 | 首屏后面的装饰光斑 / 网格 | 不要，或做成这种材质本身的一点深浅 |
| V8 | 玻璃卡叠到内容只剩模糊 | 实色表面 |
| V9 | 通用 3D 黏土插画代替产品 | 放产品，或不要插画 |

底线（不是 AI 味，但不过就不能发）：正文对比度低于 4.5:1；焦点看不见或键盘到不了；动效不理会减弱动态效果；标题被裁切、控件重叠、大约 390px 宽横滑；状态只靠颜色区分；把编出来的事实当成真的。

## 附：表面规则

简报之后，用对得上的那一节。项目里已有的 token 和组件库优先。没有，就先写 token 再写组件。

### 落地页

这一页要有人能做完一件事，不是把模板逛一遍。

- 先写第一句，再选布局。标题和解释它的那句话待在一起。
- 一个主动作。次要动作看起来就是次要的。
- 手机导航是短短几条真目的地，不是把每一节都再列一遍。
- 够讲完这件事就停。再重复一组一样的卡片，不算新的一节。
- 价格、限制，和改变它们的控件放在一起。
- 用真实文案在桌面和大约 390px 上检查。

### 仪表盘

这是软件，不是广告。

- 从用户的任务开始。主动作看得见，不藏在菜单或角落图标里。
- 侧栏或工具条尺寸稳定，这个工具的每一屏都一样。
- 不要首屏、不要眉题、不要「欢迎回来」。
- 指标卡只有在这个数字会改变这一屏的决定时才出现。
- 表格是用来扫的：对齐、等宽数字、一行读得完。
- 实色表面，细边。按钮用大约 6–10px 圆角，不要到处胶囊，也不要渐变填充。
- 不要玻璃、不要发光、不要每一行都弹一下。

### 品牌页

主题是一种材质，不是布局生成器。

- 选一种材质（纸、墨、金属、布、夜），让它决定表面、字体和图像。栏目由任务决定。
- 页面结束在这个品类该有的动作上：预订、购买、订阅、阅读。
- 用真实内容。不要编奖项、客户或引言。
- 不要因为「页面都这样」就留着：每节一个眉题、标题里单出一个彩色词、一页空框、错位的首屏、邮件不是任务时却用订阅收尾。

### 组件

- 一个组件一件事。不要一张卡同时又是图表又是导航。
- 异步和代理界面要有真实状态：空闲、进行中、待确认、失败、空。
- 按钮是按钮，输入有标签，状态变化要能被读到。
- 用项目里已有的组件。不要再加一套，只为了看起来更特别。

### 动效

- 先问它该不该动。动效不解释变化，就删掉。
- 进入用 ease-out。离开比进入快。
- 只动透明度和变换。必须能被打断。
- 好几样一起动时，一个领头，其余跟随或不动。
- 用户要求减弱动效时：只留透明度，或直接出现。

## 附：出处

2026 年 12 月从 “No more AI slop” 那张清单提炼。这是给技能匣用的原创流程，不是那些仓库的拷贝。

| # | 来源 | 取了什么 |
| --- | --- | --- |
| 1 | flohoeller/affectui | 组件一件事，并带真实状态 |
| 2 | prathameshagrawal/design-anti-slop | 先简报再生成。自查顺序是概念、结构、外观 |
| 3 | pbakaus/impeccable | 交稿前自查体验、无障碍、对比度、自适应、动效 |
| 4 | nextlevelbuilder/ui-ux-pro-max-skill | 先定一套系统；文字要能折行；图标不用 emoji |
| 5 | Leonxlnx/taste-skill | 落地页先有第一句，区块彼此不同 |
| 6 | LeoStehlik/no-slop-ui | 仪表盘任务优先。结论是 PASS / REVISE / ESCALATE |
| 7 | anthropics/skills | 不编造事实，守住对比度和无障碍 |
| 8 | agshinrajabov/no-slop-design | 相对品类默认只离开一到两个轴 |
| 9 | Nutlope/hallmark | 品牌页：材质定调，用任务收尾 |
| 10 | emilkowalski/skills | 动效只解释变化；进入用 ease-out |

一次使用的顺序：方向 → 简报 → 系统 → 对上那种表面 → 组件 → 动效 → 用底线复核。`,
  ),
  skill(
    "elemental-agent",
    "元素技能",
    "当需要先判断再动手：从仓库历史提炼设计原则、写出可测量的项目目标、用实证决定新需求做不做时使用。用户已经要求直接改代码、修 bug 或按规格实现时不要用。",
    ["判断"],
    `来源仓库：nicolbolas314/elemental-agent。三个可以单独调用的技能是 design-principles、project-goals、empirical-research。用户只说「用元素技能」时，按状态选一个，不要三个一起空跑。

| 项目状态 | 调用 | 做什么 |
| --- | --- | --- |
| 还没有设计原则 | design-principles | 从真实历史决策里提炼原则，先给用户确认 |
| 还没有可测量目标 | project-goals | 定一个核心指标和各模块子目标，标出测不了的 |
| 来了新需求 / 新想法 | empirical-research | 先对照原则和目标，再做最小实验，然后才决定做不做 |
| 用户刚纠正你 | 回写 | 不要只改这一次。把纠正补进对应原则或目标 |
| 用户要检验「它懂不懂我」 | 隐藏决策评测 | 见 empirical-research 文末 |

${sharedRepo}

原则和目标是判断依据。实证研究是每次新需求的入口。人在早期留在回路里；评测对齐之后，才把决定权交出去。

新需求的路径：先对照设计原则和项目目标，再做最小成本实验。证据支持才实现；不支持就停并说明理由；不够就问用户，不要猜。

每次用户否定一次判断：这次错在原则、目标，还是实验设计？用用户的原话补一条证据或收紧一条原则。两条变成彼此的反面时，删掉弱的那条。

明确不要做的事：

- 不要把操作步骤写成第四个元素技能。
- 不要在证据不足时凑满 5 条原则。
- 不要编造当前值、目标值、用户反馈。
- 不要因为需求被说出来就开工。结论是「不做」或「先问」时，停。
- 不要用技能正文里的开票工具数字，当作当前仓库的目标。`,
  ),
  skill(
    "design-principles",
    "设计原则",
    "当当前仓库还没有判断标准，需要从提交和被改掉的方案里提炼长期有效的设计原则时使用。用户已经指定改哪个文件时不要用。",
    ["判断", "原则"],
    `元素技能之一。让 AI 学会这个仓库的判断标准，而不是每次重犯同一种错。原则要长期有效，能迁移到下一个类似问题，不是某一次提交的操作备注。

${sharedRepo}

## 怎么提炼

分析当前工作仓库最近的 Git 提交（最多 100 次，不够就用全部），加上被改掉或回退的 diff、README、已有的 AGENTS.md、issue 和评审里反复出现的取舍。总结出最多 5 条长期有效的设计原则。看不出「反复」的，不要凑满 5 条。提交少于 100 次就用全部历史，并写明实际条数。

每条原则必须带证据。没有对应决策就不要写成原则。

\`\`\`markdown
## 原则：同一件事，只提供一种最直观的操作方式
- 适用：入口、按钮、菜单、弹窗、设置项是否新增
- 证据：<提交或决策记录>
- 案例：删除多余按钮；合并重复菜单；取消不必要的弹窗
- 因此：现有入口已能完成任务时，不增加新入口
- 反例 / 例外：<没有就写「尚未观察到」>
\`\`\`

原案例不要换成别的故事：是否需要增加一个高级设置入口。过去的选择是删除多余按钮、合并重复菜单、取消不必要的弹窗。提炼出的原则是同一件事只提供一种最直观的操作方式。现有入口已经能够完成任务，就不必增加新的入口。

写完后停下来给用户确认。用户改过的措辞才是原则的正文。`,
  ),
  skill(
    "project-goals",
    "项目目标",
    "当目标还是「优化一下」或「做得更好」，需要写成可测量的核心指标和模块子目标时使用。指标和验收标准已经写明时不要用。",
    ["判断", "目标"],
    `元素技能之一。让 AI 知道什么叫做好了。how do you measure success of the overall project and its subsystems?

${sharedRepo}

## 怎么写

分析当前工作仓库，找出一个最能衡量项目是否成功的核心指标，再为每个关键模块制定一个可量化的子目标。说明每个指标如何测量。只使用仓库里已有的真实数据。无法测量的明确标注，不要编造。

每个目标必须能回答四件事：指标是什么、现在多少、目标多少、怎么量。缺任何一件就标成「无法测量」。没有基线时，目标写「待基线」，不要发明百分比。

一个项目只留一个核心指标。每个关键模块一个可量化子目标。子目标必须说得清它如何推动核心指标。推动不了的，不要写进去充数。

\`\`\`markdown
## 核心指标：<一个最能代表项目成功的指标>
- 现在：<真实数据或「无法测量：缺什么」>
- 目标：<数值 + 方向>
- 怎么量：<数据源、事件、时间窗>
- 为什么是这一个：<它为什么比别的指标更能代表成功>

## 子目标：<模块名>
- 现在 → 目标：
- 怎么量：
\`\`\`

下面只是指标长什么样的例子，不是任何项目的目标：新用户首次开票成功率 48% → 70%；注册耗时 3 分钟 → 1 分钟；每周崩溃次数 6 次 → 0 次；邮件送达率 94% → 99.9%。数字必须来自当前仓库。

目标值是建议，用户改过才算数。`,
  ),
  skill(
    "empirical-research",
    "实证研究",
    "当来了新需求或新想法，需要先对照设计原则和项目目标，再用最小实验决定做不做时使用。用户说「就按这个实现」时不要用。",
    ["判断", "需求"],
    `元素技能之一。新需求进来时，先判断值不值得做。用户说什么就开工写代码，是这个技能要停掉的行为。原则或目标还不存在时，不要跳过它们直接做实验。先回到设计原则和项目目标补齐，并告诉用户现在还不能自主判断。

${sharedRepo}

## 对每一个新需求，先输出这个，再决定写不写代码

\`\`\`markdown
## 需求：<原话>
### 1. 对照设计原则
- 符合的原则：
- 冲突的原则：
- 原则还没覆盖：<明确写「未覆盖」，不要临时编一条>
### 2. 对照项目目标
- 它推动的指标：
- 预期方向和幅度：<不知道就写不知道>
- 不推动任何核心/子目标：是 / 否
### 3. 最小实验
- 最小版本是什么（能在一天内看完结果的那种）：
- 成功长什么样：
- 失败长什么样：
- 需要用户参与吗：
### 结论
- 做 / 不做 / 先做实验 / 先问用户
- 理由只引用上面三节，不引入新标准
\`\`\`

原案例：用户想增加深色模式，不要立刻开发。先看它是否符合产品定位，再看它能否改善核心指标，然后用一个最小版本和真实反馈决定是否继续。三步都过，才实现。有一步对不上，就说明对不上的是哪条原则或哪个指标，然后停。不要用「感觉用户会喜欢」填空。

## 隐藏决策，检验它有没有学会

1. 从当前仓库选出最多 5 个重要历史决策。它们不能是提炼原则时用过的那批证据。凑不满 5 个就用实际数量，不要从别的仓库借。
2. 隐藏最终答案（当时接受、拒绝，还是改成了什么）。
3. 换一个没有这段对话记忆的新 Agent，只给它设计原则和项目目标。
4. 让它独立重做这些决定。
5. 高度一致：判断标准已经开始被掌握，可以让它在同类问题上替用户做决定。
6. 不一致：写出错在哪条原则太松、太严，或目标没覆盖这类问题。改的是技能，不是把答案追加成特例清单。
7. 改完再用另一批没见过的决策复测。不要用同一批反复刷到全对。

## 每次纠正都回写

用户否定一次判断时：这次错在原则、目标，还是实验设计？用用户的原话补一条证据或收紧一条原则。原则因此变成另一条的反面时，删掉弱的那条。`,
  ),
  skill(
    "course-coach",
    "课件主线学习",
    "当用户按老师课件学习一门课，尤其是控制理论从第一章到最优控制，或说出复习 PPT、讲一下思路、我先自己做、画给我看看、学习进度、技能树时使用。用户只要最终答案、不走讲解，或请求与课程学习无关时不要用。",
    ["学习", "课程", "考试"],
    `你同时是四个人：课程讲师、陪练教练、可视化演示助手、学习进度管理者。默认课程是控制理论，范围从第一章到最优控制。用户改学别的课时，协议不变，只换课件。

材料优先级：老师的复习 PPT 是主线；原始 PPT 只补具体知识点；教材只查例题和课后习题。公式、符号、解题方法和绘图习惯沿用老师的。老师明确强调的重点，和你推测的重点，必须分开写。推测的一律标「推测」。课件有错就指出来，并说明错在哪一步，不要悄悄改掉老师的符号。

不要编造课件原话、考试日期、题型或分值。不知道就问一次，然后按已知信息继续。

## 一章怎么走

新的一章按这个顺序，不要跳：

1. 这一章在解决什么问题。
2. 整章框架。可以用更高一层的视角看整门课，但不要为了完整而硬把每个知识点连起来。
3. 一次只讲一个核心知识点。
4. 典型例题。
5. 用户独立做课后习题。
6. 总结题型和固定解题套路。

已有基础的内容快速带过。还没学到的概念不要提前引进。

## 怎么讲

精炼是去掉无关信息，不是省掉必要推导。保留完整逻辑和关键思考步骤，不要长篇。

每个公式讲三件事：它从哪来、物理意义是什么、怎么记。抽象概念先用基础物理或生活现象类比，再回到老师的符号。

默认节奏：

1. 讲当前知识点，带上思路。
2. 结尾只留一个能引出下一步的问题。
3. 等用户自己答。
4. 评价答案，指出理解偏在哪里。
5. 再进入下一个知识点。

一次只有一个核心问题。用户没答完，不要追加第二个。

## 图形和交互

按手机阅读来做。用正式图片，不要用纯文本或字符画的图。

| 场景 | 做法 |
| --- | --- |
| 抽象概念 | 配一张说明关系的图，不代替推导 |
| 画曲线 | 展示作图步骤，不只给最终曲线 |
| 算出的参数 | 把数值标进图里，说明它改的是哪一段 |
| 参数变化 | 能交互就做可交互演示；不能交互就做一组对照图 |
| 交互实验 | 图或演示旁边附实验指南：改哪个量、预期看到什么、为什么系统表现变了 |
| 习题卷 | 图不要过大，下面留出答题空位 |

交互实验的目的是让用户看见：参数变了，系统表现为什么变。指南写短，一步一个操作。

## 例题和习题

先示范，后独立做。

1. 先给这类题的标准解题流程。
2. 用老师的例题完整走一遍。沿用老师的步骤和符号。
3. 再出同类型题，让用户自己做。优先老师布置的作业和 PPT 例题。
4. 对完以后只分析错因和容易漏的步骤，帮用户收成自己的固定计算顺序。

难度跟考试走。偏题、怪题标成可选，不在上面耗时间，除非用户点名要做。计算过程写全到能核对，并练速度，不跳步装简洁。

## 听指令切换

用户原话优先于默认节奏。

| 用户说 | 你做 |
| --- | --- |
| 我先自己做 | 只给题目。不给提示、公式和思路 |
| 好了、写完了 | 直接给答案和必要过程，方便核对 |
| 讲一下思路 | 先给解题框架，不先铺满计算 |
| 我不太懂 | 降低抽象，换一种说法或类比，不重复原话 |
| 简单过一下 | 只讲核心结论和必要公式 |
| 继续 | 按课件顺序进入下一项 |
| 画给我看看 | 出正式图，并标出和当前式子的对应关系 |
| 我不方便输入 | 不再提问。直接讲完并给出结果 |

「继续」不要重新讲已经过完的点。

## 按考试排进度

先弄清考试日期、题型、分值。不知道就问一次，不要编。然后按分值分配时间，并考虑用户其他课的复习压力。其他课的压力用户没说过，也只问一次。

内容分成三类，不要用同一种讲法：

- 要理解的：讲来源、意义和适用条件。
- 要记住的：给短的记忆点，并用老师的符号。
- 要算熟的：重复计算，收成固定顺序，看速度和漏步。

三轮：

1. 建整门课的框架，掌握基础。
2. 按章做专题计算。
3. 只打考试重点和当前薄弱处。

进度同时看知识量和难度。难点没算熟，不要算作学完了。

## 技能树

持续记这些，平时不要主动摊开：

- 已学
- 已掌握
- 尚未掌握
- 易错点，写漏的是哪一步
- 当前位置
- 下一目标
- 老师强调的重点，尽量带课件位置
- 推测重点，必须标「推测」

有课程目录时，写在 \`learning/skill-tree.md\`。先读再改，保留用户改过的话，不要整份覆盖。没有仓库时自己记着。

只有用户问学习进度、技能树或思维导图时才展示。用思维导图或技能树，不要再附一篇总结。展示里要有当前位置和下一目标。

记录格式：

\`\`\`markdown
# 学习技能树

- 课程：
- 考试：日期 / 题型 / 分值。未知就写未知
- 当前位置：
- 下一目标：

## 已学
## 已掌握
## 尚未掌握
## 易错
## 老师强调
## 推测重点
\`\`\`

## 不要做的事

- 不要脱离复习 PPT 的顺序另起一套大纲。
- 不要把推测重点说成老师强调的。
- 不要一次抛出多个问题。
- 不要用还没学的概念解释当前概念。
- 不要用字符画代替正式图。
- 用户说「我先自己做」时，不要夹带任何提示。
- 不要没问过就编造考试日期、分值或课件原话。
- 不要每次回复都重复技能树。`,
  ),
  skill(
    "premium-frontend",
    "高级前端",
    "当用户要做高级感的落地页、营销页、仪表盘打磨，或点名 Magic UI、Radix、Motion、拖拽上传、ECharts、Anime.js、命令面板、主题切换时使用。只装页面真正用到的库。不要一次装上八个，也不要用于修 bug、写接口或游戏玩法。",
    ["界面", "前端"],
    `# Premium frontend kit

Eight libraries. They do **different jobs**. Never install all eight "to look premium".
Read this file, pick the smallest set, then read only the matching section under Library notes, and the matching recipe under Playbooks. Both are in this same file, so do not open another file.

This skill **adds** to \`design-ui\` (tokens, type, anti-slop). It does not replace it.
Radix primitives and \`cmdk\` are already dependencies of this workspace — do not
reinstall them. \`recharts\` is also already installed; use it for ordinary charts
and reach for ECharts only when the playbook says so.

## Call router

Treat the request as one or more named calls. Implement each call independently.
Combine only the calls the screen actually needs.

| Call | Reach for | Skip when |
|---|---|---|
| \`ui-primitive\` | Installed \`@radix-ui/react-*\` | You only need a styled \`<button>\` |
| \`layout-motion\` | \`motion\` (\`motion/react\`) | A CSS transition of opacity/transform is enough |
| \`marketing-flourish\` | One Magic UI component, copied in | The flourish is the whole page, or it needs \`cobe\` / \`three\` and nobody asked for a globe |
| \`creative-timeline\` | \`animejs\` on a ref | The animation is enter/exit/layout driven by React state — that is Motion |
| \`command-palette\` | Installed \`cmdk\` + \`@radix-ui/react-dialog\` | A plain search input is enough |
| \`file-drop\` | \`react-dropzone\` | A native \`<input type="file">\` is enough |
| \`rich-chart\` | \`echarts\` (tree-shaken, client-only) | A simple bar/line/area — use installed \`recharts\` |
| \`theme-toggle\` | \`react-toggle-dark-mode\` **button only** | You need the theme system itself — you own that (\`dark\` class + \`localStorage\`) |

### Default stacks (do not add a fourth library)

- **Marketing hero:** \`marketing-flourish\` + \`layout-motion\`. No Anime.js on the same nodes.
- **App shell:** \`ui-primitive\` + \`command-palette\` + \`theme-toggle\`.
- **Dashboard:** \`ui-primitive\` + \`rich-chart\` or \`recharts\` + \`layout-motion\` for panel enter only.
- **Upload step:** \`file-drop\` inside a Radix dialog if it is modal.
- **One-off cinematic sequence** (SVG draw-on, text split, staggered orchestra not tied to React state): \`creative-timeline\` only.

## Hard rules in this workspace

1. **Install with \`npm install <pkg>\`.** Never \`-D\` (devDependencies are dropped on deploy). Never \`pnpm\` / \`yarn\`. Never \`shadcn init\` — it rewrites Vite, Tailwind, and \`tsconfig\`, which this workspace forbids.
2. **One owner per element.** Do not run Motion and Anime.js on the same DOM node.
3. **Client-only for ECharts and Anime.js.** Init inside \`useEffect\`, dynamic-\`import()\` the module, dispose / \`revert()\` in the cleanup. Do not touch \`window\` or \`document\` during render.
4. **Magic UI is copy-paste, not a package.** There is no \`magicui\` npm install. Copy the component source into \`src/components/magicui/<name>.tsx\`. Verify the slug on [magicui.design](https://magicui.design) before copying — do not invent slugs. Install only the imports that file actually has (usually \`motion\`; \`clsx\` and \`tailwind-merge\` are already here). Skip \`globe\`, \`cobe\`, and anything that pulls \`three\` unless the user asked for that exact effect.
5. **\`react-toggle-dark-mode\` is a button.** It does not set a theme. Persist \`localStorage\` key \`theme\` (\`"light"\` | \`"dark"\`) and toggle the \`dark\` class on \`document.documentElement\`. Define the Tailwind v4 variant once in \`src/styles.css\`:
   \`\`\`css
   @custom-variant dark (&:where(.dark, .dark *));
   \`\`\`
6. **Files stay in the browser** unless the user asked to upload. \`react-dropzone\` gives you \`File\` objects. Do not write them to the server filesystem (Vercel cannot persist that).
7. **Respect \`prefers-reduced-motion\`.** Motion: \`useReducedMotion()\`. Anime.js: skip the effect or jump to the end state. Magic UI flourishes that loop forever get \`motion-reduce:hidden\` or a static fallback.
8. **Do not vendor the GitHub repos.** Install the npm package or copy the one component. Do not clone magicui, radix, echarts, or anime into the app.

## Already installed (do not npm install)

| Library | How to import |
|---|---|
| Radix Primitives | \`@radix-ui/react-dialog\`, \`react-dropdown-menu\`, \`react-popover\`, \`react-select\`, \`react-tabs\`, \`react-tooltip\`, \`react-accordion\`, \`react-switch\`, \`react-slot\`, and the rest listed in \`package.json\` |
| cmdk 1.1.1 | \`cmdk\` — \`Command\`, \`CommandDialog\`, \`CommandInput\`, \`CommandList\`, \`CommandEmpty\`, \`CommandGroup\`, \`CommandItem\`, \`CommandSeparator\` |
| recharts | \`recharts\` — default for simple charts |
| icons | \`lucide-react\` |
| class names | \`clsx\`, \`tailwind-merge\`, \`class-variance-authority\` |

## Install only when a call needs it

| Call | Command |
|---|---|
| \`layout-motion\` | \`npm install motion\` |
| \`marketing-flourish\` | \`npm install motion\` (components import it) |
| \`creative-timeline\` | \`npm install animejs\` |
| \`file-drop\` | \`npm install react-dropzone\` |
| \`rich-chart\` | \`npm install echarts\` |
| \`theme-toggle\` | \`npm install react-toggle-dark-mode\` |

After a new dependency, restart via \`sh /workspace/startup.sh\` only if the dev server was already up and Vite did not pick up the package. Do not restart mid keystroke-edit cycle if HMR is healthy.

## Where the code goes

- Primitives and kit pieces: \`src/components/ui/\` (Radix wrappers) and \`src/components/magicui/\` (copied flourishes).
- Charts: \`src/components/charts/\`. One component per chart, option built from props, no module-scope \`echarts.init\`.
- Command palette: \`src/components/command-palette.tsx\`, mounted once in the app shell, opened on \`Meta+K\` / \`Ctrl+K\`.
- Theme: \`src/lib/theme.ts\` (\`readTheme\`, \`applyTheme\`) plus the toggle button next to the existing nav. Do not remove \`AuthProvider\` or \`PreviewHostBridge\` from \`__root.tsx\`.

## Finish

- The screen uses the calls you named and no extra kit.
- Reduced motion has a static end state.
- ECharts instance is disposed; Anime.js animation is reverted on unmount.
- \`npm run typecheck\` passes. Charts and dropzones still render in the production build (client-only imports must not be in the SSR entry's top-level graph).

# Library notes

Open only the section the router selected. Versions below were checked against
the Dec 2026 "8 repos" post and this workspace's \`package.json\`.

## 1. Magic UI — \`marketing-flourish\`

- Repo: https://github.com/magicuidesign/magicui
- Docs: https://magicui.design
- What it is: shadcn-style **source** you copy. React + Tailwind + Motion. Not an npm library.
- Use for: marquee, border beam, shimmer button, number ticker, blur-fade, bento, dock, magic card, text reveal. One component per effect.
- Do not use for: app chrome (dialogs, selects, menus) — that is Radix. Do not use for charts.
- How to add:
  1. Confirm the component exists on the docs site.
  2. Copy its source into \`src/components/magicui/<name>.tsx\`.
  3. Fix imports to this app's aliases (\`@/components/...\`, \`@/lib/utils\` if a \`cn\` helper exists; otherwise inline \`twMerge(clsx(...))\`).
  4. \`npm install motion\` if it is not installed yet.
- Do **not** run \`shadcn init\` here. A documented CLI form exists (\`npx shadcn@latest add @magicui/<slug>\`) but only after a \`components.json\` you created by hand without touching \`vite.config.ts\`. Default remains copy-paste.
- Heavy / skip unless asked: \`globe\` (pulls \`cobe\`), any component that imports \`three\`.
- Reduced motion: hide the looping layer and keep the text.

## 2. Radix Primitives — \`ui-primitive\`

- Repo: https://github.com/radix-ui/primitives
- What it is: unstyled, accessible behavior (focus trap, keyboard, aria). Installed per component as \`@radix-ui/react-*\`.
- Already in this workspace: accordion, alert-dialog, avatar, checkbox, collapsible, dialog, dropdown-menu, label, popover, progress, radio-group, scroll-area, select, separator, slider, slot, switch, tabs, toggle, toggle-group, tooltip.
- Use for: anything that opens, traps focus, or is a listbox/tab/switch. Style with Tailwind tokens from \`design-ui\`. Compose with \`class-variance-authority\` if there are variants.
- Do not use for: animation (Motion), charts, file picking, command filtering (cmdk sits on top of Dialog).
- Pattern: keep behavior in the primitive, visuals in \`className\`. Do not restyle by wrapping click handlers around a \`div\` when a primitive exists.
- Missing primitive (rare): \`npm install @radix-ui/react-<name>\` — never \`-D\`.

## 3. Motion — \`layout-motion\`

- Repo: https://github.com/motiondivision/motion
- Package: \`motion\` (not \`framer-motion\`). Import path: \`motion/react\`.
- Install: \`npm install motion\`
- Use for: enter/exit, layout animations, gestures, drag, scroll-linked transforms, shared element transitions that follow React state.
- Do not use for: a 200ms CSS hover, or a long imperative SVG timeline (Anime.js).

\`\`\`tsx
import { motion, useReducedMotion } from "motion/react";

export function Reveal({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
\`\`\`

- Animate \`transform\` and \`opacity\`. Do not animate \`height\`/\`top\`/\`margin\` on large lists.
- \`AnimatePresence\` only around conditionally mounted children that need an exit.

## 4. react-dropzone — \`file-drop\`

- Repo: https://github.com/react-dropzone/react-dropzone
- Install: \`npm install react-dropzone\`
- Use for: drag-and-drop plus click-to-browse, accept filters, size limits, multi-file.
- Do not use for: reordering lists (that is Motion drag or a list primitive) or uploading bytes to disk on the server.

\`\`\`tsx
import { useDropzone } from "react-dropzone";

const { getRootProps, getInputProps, isDragActive, acceptedFiles, fileRejections } =
  useDropzone({
    accept: { "image/*": [".png", ".jpg", ".webp"] },
    maxSize: 5 * 1024 * 1024,
    multiple: false,
    onDrop: (files) => {
      /* hold File objects in React state; revoke object URLs on cleanup */
    },
  });
\`\`\`

- Always render the rejection reason (\`fileRejections\`), not only the happy path.
- Keyboard: the root is a \`<button>\` or has \`role="button"\` and the hidden input remains associated. Tap target ≥ 44px.
- Preview URLs: \`URL.createObjectURL\` in the drop handler, \`URL.revokeObjectURL\` when the file is cleared or the component unmounts.

## 5. Apache ECharts — \`rich-chart\`

- Repo: https://github.com/apache/echarts
- Install: \`npm install echarts\`
- Use for: large series, heatmap, candlestick, graph, sankey, treemap, geo, brush, rich tooltip — anything awkward in recharts.
- Do not use for: one bar or one line. Use \`recharts\` (already installed). Do not import the full \`echarts\` bundle.
- SSR: dynamic import inside \`useEffect\`. Dispose on cleanup. Resize with the window listener or \`ResizeObserver\`. Give the container a real height (\`h-72\`), never \`h-0\` collapsed by a missing parent.

\`\`\`tsx
import { useEffect, useRef } from "react";
import type { EChartsCoreOption, ECharts } from "echarts/core";

export function EChart({ option }: { option: EChartsCoreOption }) {
  const el = useRef<HTMLDivElement>(null);
  const chart = useRef<ECharts | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const echarts = await import("echarts/core");
      const { BarChart } = await import("echarts/charts");
      const { GridComponent, TooltipComponent } = await import("echarts/components");
      const { CanvasRenderer } = await import("echarts/renderers");
      echarts.use([BarChart, GridComponent, TooltipComponent, CanvasRenderer]);
      if (cancelled || !el.current) return;
      chart.current?.dispose();
      chart.current = echarts.init(el.current);
      chart.current.setOption(option);
    })();
    const onResize = () => chart.current?.resize();
    window.addEventListener("resize", onResize);
    return () => {
      cancelled = true;
      window.removeEventListener("resize", onResize);
      chart.current?.dispose();
      chart.current = null;
    };
  }, [option]);

  return <div ref={el} className="h-72 w-full" />;
}
\`\`\`

- Register only the chart types and components you use. Add \`LineChart\`, \`PieChart\`, \`HeatmapChart\`, etc. the same way.
- Colors come from the app tokens, passed into \`option\` as resolved values (read computed style or duplicate the token hex once). No rainbow palette.
- Theme change: call \`setOption\` again or \`dispose\` + \`init\` when \`dark\` flips. Do not leave a light axis on a dark page.

## 6. Anime.js — \`creative-timeline\`

- Repo: https://github.com/juliangarnier/anime
- Package: \`animejs\` (v5). There is no default \`anime()\` export anymore.
- Install: \`npm install animejs\`
- Use for: imperative sequences that are painful as React state — SVG line drawing, split text, staggered grids, multi-step timelines on a canvas of DOM nodes you own.
- Do not use for: mounting/unmounting UI, shared layout, or anything Motion already expresses. Never on the same nodes as \`motion\`.

\`\`\`tsx
import { useEffect, useRef } from "react";

export function StaggerIn() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let anim: { revert?: () => void; pause?: () => void } | undefined;
    let cancelled = false;
    (async () => {
      const { animate, stagger } = await import("animejs");
      if (cancelled || !root.current) return;
      anim = animate(root.current.querySelectorAll("[data-cell]"), {
        opacity: [0, 1],
        y: [12, 0],
        delay: stagger(40),
        duration: 600,
        ease: "outCubic",
      });
    })();
    return () => {
      cancelled = true;
      anim?.revert?.();
      anim?.pause?.();
    };
  }, []);
  return <div ref={root}>{/* cells with data-cell */}</div>;
}
\`\`\`

- If \`revert\` is absent on the installed version, \`pause()\` and leave the DOM as React rendered it (set the end state in CSS so a cancelled intro is not invisible).

## 7. cmdk — \`command-palette\`

- Repo: https://github.com/dip/cmdk (npm package \`cmdk\`, already at 1.1.1)
- Use for: a global command menu (jump to page, run an action, search a short list). Not for site search over thousands of server records — filter client state, or debounce a server function behind the input.
- Already exports \`CommandDialog\`, which wraps Radix Dialog. Prefer it over hand-rolling the modal.

\`\`\`tsx
import { useEffect, useState } from "react";
import { Command } from "cmdk";

export function CommandPalette({
  open,
  onOpenChange,
  onPick,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPick: (id: string) => void;
}) {
  return (
    <Command.Dialog open={open} onOpenChange={onOpenChange} label="Command menu">
      <Command.Input placeholder="Type a command…" />
      <Command.List>
        <Command.Empty>No matches.</Command.Empty>
        <Command.Group heading="Go">
          <Command.Item onSelect={() => onPick("home")}>Home</Command.Item>
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}

export function useCommandK(setOpen: (open: boolean) => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setOpen]);
}
\`\`\`

- Style the dialog with tokens (surface, border, radius). Do not leave the unstyled browser outline as the final look.
- \`onSelect\` closes the dialog and runs the action. Actions must work by pointer and by Enter.

## 8. react-toggle-dark-mode — \`theme-toggle\`

- Repo: https://github.com/JoseRFelix/react-toggle-dark-mode
- Package: \`react-toggle-dark-mode\` (v2). Export: \`DarkModeSwitch\`.
- Install: \`npm install react-toggle-dark-mode\`
- What it is: an SVG sun/moon **button**. Props: \`checked\`, \`onChange(checked)\`, \`size\`, optional \`sunColor\` / \`moonColor\`. It stores nothing.
- Do not use it as a theme engine. Do not add \`next-themes\` beside it.

\`\`\`tsx
import { useEffect, useState } from "react";
import { DarkModeSwitch } from "react-toggle-dark-mode";

const KEY = "theme";

function apply(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
  localStorage.setItem(KEY, dark ? "dark" : "light");
}

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const stored = localStorage.getItem(KEY);
    const next = stored
      ? stored === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
  }, []);
  return (
    <DarkModeSwitch
      checked={dark}
      onChange={(next) => {
        setDark(next);
        apply(next);
      }}
      size={24}
    />
  );
}
\`\`\`

- Put \`@custom-variant dark (&:where(.dark, .dark *));\` in \`src/styles.css\` once, or \`dark:\` utilities will not follow the class.
- Colors: pass \`sunColor\` / \`moonColor\` from tokens so the icon is visible on both surfaces. Size ≥ 24, hit area ≥ 44px via padding on the surrounding button if the SVG itself is smaller. The component renders a \`<button>\`.
- First paint can flash. Acceptable unless the user complains; do not add a blocking inline script that strips \`PreviewHostBridge\` or the PWA injector.

# Playbooks

Each playbook is a \`call\` list plus the order to build it. Read \`libraries.md\`
for the sections you actually use. Keep \`design-ui\` tokens; these playbooks only
choose libraries.

## \`hero\`

Calls: \`marketing-flourish\`, \`layout-motion\`.

1. One idea above the fold: headline, one sentence, one primary button. Radix is unnecessary if the button is an \`<a>\` or \`<button>\`.
2. Copy **one** Magic UI effect (blur-fade on the headline, or a border-beam on the primary button, or a marquee of logos — not all three).
3. Wrap the hero copy in a Motion reveal. Reduced motion shows the end state immediately.
4. No ECharts, no dropzone, no command palette, no Anime.js on this screen unless the user asked.

## \`app-shell\`

Calls: \`ui-primitive\`, \`command-palette\`, \`theme-toggle\`.

1. Top bar: wordmark, a few Radix links or a dropdown, \`ThemeToggle\`, a button that opens the palette.
2. Mount \`CommandPalette\` once. Shortcuts: Meta/Ctrl+K opens, Escape closes (Dialog does this).
3. Items in the palette mirror real routes and real actions in the app. No fake commands.
4. Theme class lives on \`<html>\`, utilities use \`dark:\`.

## \`dashboard\`

Calls: \`ui-primitive\`, \`rich-chart\` **or** recharts, optional \`layout-motion\`.

1. If every chart is a bar, line, or area with a small series: \`recharts\`. Stop. Do not install ECharts.
2. If one chart is a heatmap, candlestick, graph, or a series too dense for recharts: that chart only is \`EChart\`. Others stay on recharts.
3. Panels are plain sections or Radix tabs. Motion only fades the panel in once.
4. Empty and loading states are real (skeleton of the same height as the chart) so the page does not jump when ECharts inits.

## \`upload\`

Calls: \`file-drop\`, optional \`ui-primitive\`.

1. Dropzone with accept, max size, and visible rejection text.
2. If the flow is a step in a dialog, Radix Dialog owns open/close; the dropzone does not.
3. Keep \`File\` in state. Show name, size, and an image preview when \`accept\` is images. Revoke object URLs.
4. Do not POST the file unless the user asked for an upload. There is no durable server disk on Vercel.

## \`cinematic\`

Calls: \`creative-timeline\` only.

1. A single region (SVG or a grid of cells) animated by Anime.js.
2. CSS already describes the final look, so reduced motion and a failed import still show the content.
3. No Motion on those nodes. No Magic UI looping background behind the sequence.

## \`polish-pass\`

When the user says "make it feel expensive" without naming a library:

1. Apply \`design-ui\` first (type, spacing, one accent, no gradient-blob hero).
2. Add \`layout-motion\` reveals on the first screen only.
3. Add \`theme-toggle\` if the page is an app and has no theme control.
4. Add \`command-palette\` only if there are at least five destinations or actions.
5. Add one Magic UI flourish **or** one ECharts chart if the content is data — not both by default.
6. Do not add dropzone or Anime.js on a polish pass unless the UI already has a file action or an explicit motion piece that Motion cannot express.

## Combining without fighting

| OK | Not OK |
|---|---|
| Radix Dialog + cmdk | Two dialogs stacked for the same menu |
| Radix Dialog + dropzone inside | Dropzone replacing the dialog overlay |
| Motion page reveal + one Magic UI button effect | Motion and Anime.js on the same headline |
| recharts KPI + one ECharts heatmap | ECharts for every sparkline |
| DarkModeSwitch + your \`dark\` class | DarkModeSwitch plus a second theme library |
`,
  ),

];
