# dsh-sidebar-panel-buttons

把 dsh Web 侧边栏顶部的**全局面板菜单**（插件 / 扩展管理 / 定时任务 / IM …）从「竖向文字列表」
收起为一排**横向图标按钮**；要不要收起，是**设置 → 通用**里的一个选项，
侧边栏本身不再多出任何按钮。

| 之前：竖排文字列表 | 之后（默认）：一行图标按钮 |
| --- | --- |
| <img src="docs/panel-menu-before.webp" width="300" alt="侧边栏顶部：插件、扩展管理、定时任务、IM 四项竖排的文字菜单，每行图标加文字"> | <img src="docs/panel-menu-after.webp" width="312" alt="同一区域变成一行四个 36px 图标按钮，工作区列表随之整体上移"> |

设置 → 通用（本插件的行排在「字号」之后）：

```text
┌──────────────────────────────────────────────────────────┐
│ 语言 / 主题 / 字号                                        │
│ ──────────────────────────────────────────────────────── │
│ 侧边栏面板菜单                        ┌───────┬────────┐ │
│ 侧边栏顶部的全局面板菜单（插件、扩展  │ 按钮行 │  列表  │ │
│ 管理、定时任务、IM 等）如何排列。      └───────┴────────┘ │
│ ──────────────────────────────────────────────────────── │
│ 链接打开方式 / 开发者工具 / 快捷键 …                       │
└──────────────────────────────────────────────────────────┘
```

## 效果

| | 之前 | 之后（默认） |
| --- | --- | --- |
| 该区域 | 4 行「图标 + 文字」，每行 36px 高 | 一行 36×36 图标按钮，横向排列 |
| 文字 | 常显 | 隐藏，悬停显示同名 tooltip |
| 「更多」 | 同为「图标 + 文字」 | 与其它按钮一样隐藏文字，只留 36×36 图标 |
| 侧边栏窄条（rail） | 图标竖排 | 不变（插件在此阶段不写任何规则） |
| 侧边栏其它部分 | 工作区 / 会话列表 / 底部按钮一律不动，不加任何控件 | 同左 |

在**设置 → 通用**里选择「按钮行 / 列表」即可切换；选择记在浏览器 `localStorage`，
刷新后保持。默认是按钮行。

## 收起与「更多」

- **溢出**：按钮行保持单行。按 `nav` 的实际宽度算一行能放几格（36px 按钮 + 4px 间距，
  「更多」占一格）；放不下的、排在后面的面板自动藏起来，列进「更多」菜单的
  **已收起** 分区。窗口/侧边栏变宽时它们自动回到按钮行，不用刷新。
- **右键**：在任意面板按钮上右击，弹出 shell 原生样式（`ctx.contextMenus`）的菜单，
  选「收起到更多」即可把该面板移入「更多」。选择存浏览器
  `localStorage`（键 `dsh-sidebar-panel-buttons:collapsed`），刷新后保持。
- **固定**：「更多」→「已收起」里，手动收起的面板右侧有图钉按钮，点一下放回按钮行。
- 「插件」入口（`plugins`）不能收起（shell 的「更多」列表本身排除了它）：右键它时
  菜单里那条是灰掉的说明「插件入口不能收起」，不会落到浏览器自己的右键菜单。
- 收起只在紧凑行（「按钮行」模式且侧边栏展开）生效；切回「列表」或侧边栏收起的
  rail 时，所有面板照 shell 原样显示。

## 安装

### 方式 1：CLI（推荐，包/锁文件保持一致）

```sh
dsh plugin --profile core-020 add /Users/ruan/projects/dsh-home/dsh-sidebar-panel-buttons
# 若 dsh 不在 PATH 里：
node "/Users/ruan/Library/Application Support/dsh-tauri/dependencies/dsh/node_modules/@deepseek-ai/dsh/lib/bin.js" \
  plugin --profile core-020 add /Users/ruan/projects/dsh-home/dsh-sidebar-panel-buttons
```

这条命令把本包以 `link:` 写进 profile 依赖、追加到 `dsh.profile.bundles`，并应用本包
`cordis.patch.yml` 里的挂载行——与 `dsh-tauri-*` 这些插件在本机的挂载方式完全一致。

### 方式 2：手动挂载（不碰 package.json / lockfile）

```sh
ln -s /Users/ruan/projects/dsh-home/dsh-sidebar-panel-buttons \
  ~/.dsh/profiles/core-020/node_modules/dsh-sidebar-panel-buttons
```

然后在 `~/.dsh/profiles/core-020/cordis.patch.yml` 末尾追加：

```yaml
- insert:
    - id: sidebar-panel-buttons
      name: dsh-sidebar-panel-buttons
```

> 这种方式在下次 `pnpm install` 清理“多余”符号链接后会失效，届时启动会因为
> `ERR_MODULE_NOT_FOUND` 报错——长期使用请走方式 1。

### 方式 3：图形界面

侧边栏「插件」页 → 添加插件 → 填上面的绝对路径。

### 生效

profile 配置默认可热重载，客户端插件变更会被推送到已打开的页面。没变化就刷新页面（⌘R），
再不行重启应用。

## 验证

```sh
curl -s http://127.0.0.1:3082/ | grep -c dsh-sidebar-panel-buttons   # 宿主启动图里应出现本包
```

页面上：那排按钮出现、且**侧边栏底部没有任何插件的按钮**即安装成功；
设置（⌘,）→ **通用** 里能看到「侧边栏面板菜单」这一行（排在「字号」之后）。
控制台里可以看到插件写的两个状态属性：

```js
document.documentElement.dataset.dshPanelButtons  // "row"（默认）或 "list"
document.documentElement.hasAttribute("data-dsh-panel-wide")  // 侧边栏是否处于展开阶段
```

## 卸载 / 回滚

- 方式 1 装的：`dsh plugin --profile core-020 remove dsh-sidebar-panel-buttons`
- 方式 2 装的：删掉那行 patch 与符号链接
- 只想临时关掉：插件页禁用，或在 设置 → 通用 里切回「列表」（不动配置）

## 实现

- 目标区域是 `sidebar.panellist`，由 `@deepseek-ai/dsh-client-ui-sidebar` 渲染：一个 `nav`
  里每个 slot 入口一行 `<button>`。行内是图标格、展开时的文字格，以及新 shell 恒定渲染的
  末尾状态格（行用 `aria-describedby` 指向它，`sidebar.panel.trailing` 的出口）。
  `nav` 的子节点既可能是按钮本身，也可能被 shell 包一层：面板入口包在 shell 自己的 entry
  格里（该格同时放这一条的「取消固定」按钮），末尾「更多」（`sidebar.panellist.actions`
  的入口）则是菜单原语的 anchor `<span>`（原语要测量触发器才能摆浮层）。所以插件按
  “直接按钮 / 直接子节点里第一个按钮”两种形状找行，包装层打 `data-dsh-panel-row-wrap`。
  该区域的**几何没有 slot 扩展点**（slot 只喂每行的图标），所以插件走样式表 + DOM 打标：
  1. 注入一张 `<style>`，**每一条规则**都由
     `<html data-dsh-panel-buttons="row" data-dsh-panel-wide>` 把关——切到 `list` 或去掉属性，
     侧边栏立刻恢复原样；
  2. 在 DOM 扫描里给容器与行打自己的 `data-dsh-panel-nav` / `data-dsh-panel-row` /
     `data-dsh-panel-label` 标签，被包装的行（面板入口的 entry 格、「更多」的 anchor
     `span`）连同包装层一起打 `data-dsh-panel-row-wrap`；entry 格里的「取消固定」按钮
     在紧凑行里被隐藏（它会盖住图标，取消固定仍可在「更多」菜单里做）；
     样式表只认这些标签，**不依赖 shell 的任何 hash 类名**。
- 依赖的“契约”只有稳定项：渲染器在每行里输出的 `data-slot="sidebar.panellist"` 锚点，
  以及行上原有的 `aria-label`（本地化菜单名）。图标格取“**包含**该锚点的那个直接子
  `span`”——不能用 `closest("span")`，锚点外面还套着 shell 的 factory 格（它本身也是
  `span`），最近的那个 `span` 不是图标格。「更多」没有这个锚点，扫描就把它认作
  “直接子节点里第一个按钮”，并用行内第一个 `span` 当图标格。除图标格与
  `aria-describedby` 指到的状态格外，其余 `span` 才当标签格——状态格恒定存在，
  把它算成标签会让收起态的 rail 一直被判定为“展开”。
  状态格在紧凑行里会被打 `data-dsh-panel-trailing` 并 `display: none`：shell 展开态给它
  留了 `min-width`，留在 36px 的行里会把图标顶出方块（`justify-content: center` 下
  内容向左溢出）。
  tooltip 就是 `content: attr(aria-label)`，不需要额外 DOM；首/末行的 tooltip 贴边规则
  由扫描按**行序**打 `data-dsh-panel-edge`（`first` / `last`），因为「更多」在包装层里，
  `:first-child` / `:last-child` 已经不能代表行序。
- `data-dsh-panel-wide` 只在“有文字标签”的展开阶段出现，所以窄条 rail 完全走 shell 原样式。
- 扫描在稳态是 O(行数)：定位到的 `nav` 会缓存，只有离开文档才重新定位；
  `MutationObserver` 负责「插件后注册面板」「侧边栏展开/收起」这些变化。
- **收起**是插件自己的状态，存的是 `sidebar.panellist` 条目的 id：扫描时按行的
  `aria-label` 与 `slots.entriesOfSlot("sidebar.panellist")` 的顺序对齐。它不改 shell
  的固定状态（那份状态只在内存里，由 shell 自己管）。
- 溢出容量按 `nav.clientWidth` 和计算样式里的 gap / 横向内边距算：
  `floor((宽 - 横向内边距 + gap) / (36 + gap))`；有「更多」按钮时给它留一格。导航宽度
  量不到（隐藏或未布局）时不收，退化为换行。
- 隐藏的行在行按钮和它的 entry 格上打 `data-dsh-panel-hidden`，样式表在紧凑行模式下
  `display: none`；tooltip 的 `first` / `last` 贴边只按仍然显示的行重算。
- 「更多」菜单里的 **已收起** 分区通过 shell 的 `sidebar.panellist.actions` list slot
  注册，而且只在有隐藏项期间注册、没了就注销——所以它不改变「更多」按钮是否存在。
  行用 shell 的 `MenuItemButton`，点击走 ownerProps 的 `onOpen` / `onDismiss`；图钉
  按钮从收起集合里删掉该 id（固定回按钮行）。
- 右键菜单走 `ctx.contextMenus`（`inject` 可用时才装，没有该服务的组合里只是没有右键
  菜单）：`contextmenu` 事件委托到 `button[data-dsh-panel-row]`，用自定义 target kind
  `dsh-sidebar-panel-buttons.row` 打开；`resolve` 返回「收起到更多」。
- 选项注册进 **shell 自带的「通用」列表** `settings.general.item`（`kind: list`，`order: 12`，
  排在「字号」11 与「链接打开方式」14 之间），所以插件**不占设置导航的一页**，也不再需要
  自己的标题/说明；行就是列表的一项，控件用 shell 自己的 `SegmentedControl`。
- 行几何是照 shell 的 `DeveloperToolsRow.module.css` 原样复刻的（label 左 / 控件右 /
  `gap:24px` / `padding:16px 0` / `0.5px` 分隔线 / 14px 标题 + 12px 灰字说明），
  并且行根元素就是 slot host 的直接子节点——这样 shell 自己的
  `[data-slot="settings.general.item"] > :last-child{border-bottom:none}` 会照常生效，
  无论最后一行是不是本插件。

## 测试

```sh
npm test        # 零依赖：桩 DOM 跑 apply / 扫描 / 收起与溢出 / 右键菜单 / 通用设置行 / 卸载（77 项）
npm run check   # 语法 + 清单（dsh.client、exports、bundle id、挂载行）
npm install --no-save happy-dom && npm run test:dom
                # 真 DOM：把侧边栏（含「更多」包装层、「已收起」分区）与「通用」里的
                # 那一行都渲染出来，验证选择器命中、级联生效、收起/溢出真的隐藏并落盘（52 项）
```

`test:dom` 会加载本机 dsh 自带的侧边栏样式表一起算级联，确认是「覆盖赢了」，而不只是
「我们声明了」。伪元素（tooltip）与 `border` 简写里的 `var()` 在 happy-dom 里无法计算，
这部分只做声明级断言。

## 限制

- 上游若改写该区域结构（不再有 `sidebar.panellist` 出口），样式会静默失效，
  侧边栏回落到原生外观，不会报错或崩页。
- 只改这一处区域，不动工作区列表与窄条 rail；设置里只加一行，不新增页面、不改导航。
- 按钮尺寸（36px）、间距（4px）、tooltip 与设置行样式都在 `lib/client.js` 的 CSS 字符串里，可直接调。
- 布局选项和收起集合都存在浏览器 `localStorage`（键
  `dsh-sidebar-panel-buttons:layout` / `dsh-sidebar-panel-buttons:collapsed`），
  不进宿主 `settings.yaml`：它们是纯浏览器布局偏好，与侧边栏折叠状态同类。
- 需要 dsh `>=0.2.0-rc.1 <0.4.0-0`（`engines.dsh` 与 `dsh.compatibility` 都已声明）：
  `0.2.1-rc.4` 与 `0.3.0-rc.1` 已实测，`0.2.0-rc.1`～`0.3.x` 均接受，`0.4` 起会拒载。
