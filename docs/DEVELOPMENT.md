# PCLLF Web 开发指南

[返回项目首页](../README.md) · [网站工程](../web/) · [实机素材说明](NOTICE.md)

## 运行与构建

使用 Node.js 24 和 npm。以下命令从仓库根目录开始，后续 npm 命令都在 `web/` 里运行。

```sh
cd web
npm ci
npm run dev
```

开发服务器默认监听 `127.0.0.1:5173`，端口占用时以终端输出为准。访问 `/` 打开普通版首页，访问 `/neuro/` 打开 Neurosama Special Version 专题。

| 命令 | 用途 |
| --- | --- |
| `npm run typecheck` | 用 TypeScript 检查源码和测试 |
| `npm test` | 用 Node.js 测试运行器检查版本选择、时间线、滚动路线、相机姿态和弹簧插值 |
| `npm run build` | 先检查类型，再生成静态站点 `web/dist/` |
| `npm run preview` | 在本机预览已构建的站点 |

## 从哪里改

| 内容 | 入口 |
| --- | --- |
| 两个页面的构建入口 | [vite.config.ts](../web/vite.config.ts) · [普通版 HTML](../web/index.html) · [特别版 HTML](../web/neuro/index.html) |
| 普通版主流程、详情窗口和外部链接 | [main.ts](../web/src/main.ts) · [site.ts](../web/src/data/site.ts) |
| 特别版分段、预览和样式 | [neuro.ts](../web/src/neuro.ts) · [neuro.css](../web/src/styles/neuro.css) |
| 共用导航、进度和首页窗口切换 | [chrome.ts](../web/src/core/chrome.ts) · [preview-stack.ts](../web/src/launcher/preview-stack.ts) |
| 鼠标、键盘、触控与分段定位 | [pager.ts](../web/src/core/pager.ts) · [steps.ts](../web/src/core/steps.ts) |
| 漫游镜头及字幕 | [tour.ts](../web/src/data/tour.ts) |
| 滚动定位与镜头转场 | [tour.tsx](../web/src/sections/tour.tsx) · [composition.tsx](../web/src/sections/composition.tsx) |
| 第 6 镜壁纸墙 | [窗口编排与相机](../web/src/sections/wallpaper-wall.tsx) · [滚动与起伏](../web/src/styles/wallpaper-wall.css) |
| 工作台控件坐标、图层与相机 | [layers.ts](../web/src/data/layers.ts) · [mockup.ts](../web/src/launcher/mockup.ts) · [poses.ts](../web/src/launcher/poses.ts) |
| 功能文案、实机图和漫游对应关系 | [features.ts](../web/src/data/features.ts) · [features.ts 视图](../web/src/sections/features.ts) |
| 实机控件、窗口与站点标识 | [普通版控件](../web/public/wpf/) · [站点图形](../web/public/img/) · [特别版素材](../web/public/neuro-assets/) |
| 视觉样式 | [src/styles](../web/src/styles/) |
| 自动化测试 | [tests](../web/tests/) |

## 普通版漫游与详情

主线由首页、20 个镜头、更新和下载组成。顶部「全部功能」收录六类共 27 项功能。漫游中的「功能详情」会选中对应条目，「查看图层」会打开工作台拆解。关闭详情后回到原镜头。

每个镜头对应一个定格位置，Remotion 根据当前帧计算控件的位置、缩放、旋转和遮罩。滚动时播放器在两个位置之间逐帧定位。中途反向操作会从当前帧返回。系统开启「减少动态效果」时直接显示目标帧。

第 6 镜从工作台拉远，进入由 28 个 WPF 实机窗口组成的壁纸墙。镜头到位后，播放器保持在这一帧，浏览器循环移动各排窗口并改变视角。停留时可暂停滚动，打开详情或切至后台也会暂停。减少动态效果时显示静态构图。

工作台图层按 1256 × 736 的原始 WPF 采集坐标装配。改动图层时，同时检查漫游里的展开效果与独立检查器的引线、焦点和拖动旋转。第 14 至 20 镜使用 `PANEL_SHOTS` 中的 WPF 实机图，`file` 是镜头停下时的画面，可选的 `from` 是同一视口的起始状态。调整镜头顺序时，同步核对 `SHOTS`、各场景的帧区间和功能项的 `scenes`。

| 检查位置 | 预期表现 |
| --- | --- |
| [工作台展开](https://pcllf.ddzmumo.top/#tour/3) | 能打开图层检查器，关闭后回到原镜头 |
| [导航竖栏](https://pcllf.ddzmumo.top/#anatomy/4) | 直接选中第三层，手机可以从下拉列表切换 |
| [壁纸墙](https://pcllf.ddzmumo.top/#tour/6) | 观察完整滚动周期，检查暂停、继续、详情返回及前后镜头转场 |
| [种子探索](https://pcllf.ddzmumo.top/#tour/9) | 下一镜推入世界预览，反向滚动退回种子地图 |
| [世界功能](https://pcllf.ddzmumo.top/#features/4) | 打开对应分类，实机图可以放大 |
| [分组收藏夹](https://pcllf.ddzmumo.top/#tour/14) · [模组星图](https://pcllf.ddzmumo.top/#tour/15) | 切换分组和选择状态后进入星图，两个镜头各自打开对应的功能详情 |
| [独立日志](https://pcllf.ddzmumo.top/#tour/16) | 后续依次展示引导修复、实例登录、Java 更新与联机诊断 |
| [联机诊断](https://pcllf.ddzmumo.top/#tour/20) | 向下直接到更新时间线，反向滚动回到最后一镜 |

## 双子特别版专题

普通版的顶栏和下载区均有[双子特别版入口](https://pcllf.ddzmumo.top/neuro/)。专题顶栏可返回普通版，两页共用分段导航、滚轮和触控逻辑，分别维护自己的地址栏定位。特别版共有五个分段、七个停靠位置。

顶栏的 Neuro / Evil 切换网页配色和字标强调效果，默认使用 Neuro。两种配色共用原色实机画面，窗口下方的按钮独立切换壁纸预览。鼠标悬停或键盘聚焦桌宠可摸头，点击可触发比心或举起乌龟。

| 分段 | 检查位置与操作 |
| --- | --- |
| 序章 | [切换窗口](https://pcllf.ddzmumo.top/neuro/#home)，点击窗口进入已选壁纸的预览 |
| 壁纸 | 在[《你的构成》](https://pcllf.ddzmumo.top/neuro/#presets)和[《Machine Love》](https://pcllf.ddzmumo.top/neuro/#presets/2)之间切换 |
| 音乐 | 在[本地音乐](https://pcllf.ddzmumo.top/neuro/#music)与[在线曲库](https://pcllf.ddzmumo.top/neuro/#music/2)之间切换，点击截图放大 |
| 引导 | [预览欢迎页与桌宠](https://pcllf.ddzmumo.top/neuro/#guide)，关闭大图后停留在本段 |
| 下载 | [核对特别版附件](https://pcllf.ddzmumo.top/neuro/#download)，确认可返回普通版下载区 |

[壁纸预览](../web/src/sections/wallpaper.ts)使用 WPF 工作台逐帧输出的透明 WebM，每套 300 帧，分辨率 1224 × 756。网页负责运镜、切换和放大，只播放当前可见的窗口。两套壁纸独立保留播放进度，暂停状态在分段间共享。网页不播放音乐。

验证时检查两个窗口的透明边缘、暂停与继续、放大后返回和页面转入后台。浏览器启用减少动态效果或省流量模式时默认展示静帧，可手动播放。不支持 VP9 透明通道的浏览器会保留 WebP 实机图。素材出处见[第三方声明](THIRD-PARTY-NOTICES.md#双子特别版专题)。

## 版本与下载

首页、时间线和下载区先读取[版本快照](../web/src/data/releases.ts)和[时间线快照](../web/src/data/timeline.ts)。[版本请求](../web/src/lib/releases-api.ts)完成后共用一份结果。浏览器在 `sessionStorage` 中缓存 10 分钟。

- 官网的 Nginx 通过 `/releases.json` 缓存启动器仓库的公开发布记录 10 分钟。其他域名直接使用 GitHub Releases API。
- 时间线分别呈现最近五个正式版和预发布版。下载区仅在预发布版比正式版更新时提供该通道。
- 接口不可用时保留内置快照。更新快照时核对标签、发布时间、附件名和字节数，并在两个下载源分别检查 EXE、ZIP 和校验文件。
- 普通版的版本解析器仅匹配数字版本及其预发布标签。特别版在[专题 HTML](../web/neuro/index.html) 中直接链接至 [`neuro-v1.0`](https://github.com/DDZmumo/PCL-Living-Fork/releases/tag/neuro-v1.0)。更新专题时应单独核对版本、基础版本、发布日期、EXE 与 ZIP 文件名、大小和校验文件链接。

## 静态部署

构建后完整发布 `web/dist/`。Vite 使用相对资源路径，站内分段通过网址的哈希定位。静态服务器需要分别用 `index.html` 和 `neuro/index.html` 响应 `/` 与 `/neuro/`，并提供 `assets/`、`img/`、`wpf/` 和 `neuro-assets/` 下的资源。部署后直接打开两个入口和各自的下载深链，检查跨页导航与图片加载。

如需备案链接，在 `web/.env.local` 中设置 `VITE_ICP_NUMBER` 后重新构建。未设置时隐藏该链接。以 `VITE_` 开头的配置会进入浏览器产物，请只使用可以公开的值。

部署修改版时，将 [site.ts](../web/src/data/site.ts) 的 `websiteRepo`、[普通版 HTML](../web/index.html) 和[特别版 HTML](../web/neuro/index.html) 中的网站源码链接指向所运行版本的完整对应源码。许可范围见[版权声明](NOTICE.md)。
