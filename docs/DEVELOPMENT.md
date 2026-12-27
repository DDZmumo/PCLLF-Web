# PCLLF Web 开发指南

[返回项目首页](../README.md) · [网站工程](../web/) · [实机素材说明](NOTICE.md)

## 运行与构建

使用 Node.js 24 和 npm。以下命令从仓库根目录开始，后续 npm 命令都在 `web/` 里运行。

```sh
cd web
npm ci
npm run dev
```

开发服务器默认监听 `127.0.0.1:5173`，端口占用时以终端输出为准。

| 命令 | 用途 |
| --- | --- |
| `npm run typecheck` | 用 TypeScript 检查源码和测试 |
| `npm test` | 用 Node.js 测试运行器检查版本选择、时间线、滚动路线、相机姿态和弹簧插值 |
| `npm run build` | 先检查类型，再生成静态站点 `web/dist/` |
| `npm run preview` | 在本机预览已构建的站点 |

## 从哪里改

| 内容 | 入口 |
| --- | --- |
| 顶栏、底栏、详情窗口与地址栏 | [main.ts](../web/src/main.ts) |
| 页面顺序、外部链接 | [site.ts](../web/src/data/site.ts) |
| 鼠标、键盘、触控与分段定位 | [pager.ts](../web/src/core/pager.ts) · [steps.ts](../web/src/core/steps.ts) |
| 漫游镜头及字幕 | [tour.ts](../web/src/data/tour.ts) |
| 滚动定位与镜头转场 | [tour.tsx](../web/src/sections/tour.tsx) · [composition.tsx](../web/src/sections/composition.tsx) |
| 工作台控件坐标、图层与相机 | [layers.ts](../web/src/data/layers.ts) · [mockup.ts](../web/src/launcher/mockup.ts) · [poses.ts](../web/src/launcher/poses.ts) |
| 功能文案、实机图和漫游对应关系 | [features.ts](../web/src/data/features.ts) · [features.ts 视图](../web/src/sections/features.ts) |
| 实机控件、窗口与站点标识 | [public/wpf](../web/public/wpf/) · [public/img](../web/public/img/) |
| 视觉样式 | [src/styles](../web/src/styles/) |
| 自动化测试 | [tests](../web/tests/) |

## 漫游与详情

主线由首页、16 个镜头、更新和下载组成。每个镜头对应一个定格位置，Remotion 根据当前帧计算控件的位置、缩放、旋转和遮罩。滚动时播放器在两个位置之间逐帧定位。中途反向操作会从当前帧返回。系统开启「减少动态效果」时直接显示目标帧。

工作台图层按 1256 × 736 的原始 WPF 采集坐标装配。改动图层时，同时检查漫游里的展开效果与独立检查器的引线、焦点和拖动旋转。调整镜头顺序时，同步核对 `SHOTS`、各场景使用的帧区间和功能项的 `scenes`。

| 检查位置 | 预期表现 |
| --- | --- |
| [工作台展开](https://pcllf.ddzmumo.top/#tour/3) | 能打开图层检查器，关闭后回到原镜头 |
| [导航竖栏](https://pcllf.ddzmumo.top/#anatomy/4) | 直接选中第三层，手机可以从下拉列表切换 |
| [种子探索](https://pcllf.ddzmumo.top/#tour/9) | 下一镜推入世界预览，反向滚动退回种子地图 |
| [世界功能](https://pcllf.ddzmumo.top/#features/4) | 打开对应分类，实机图可以放大 |
| [最后一镜](https://pcllf.ddzmumo.top/#tour/16) | 继续向下直接到更新时间线 |

## 版本与下载

首页、时间线和下载区先读取[版本快照](../web/src/data/releases.ts)和[时间线快照](../web/src/data/timeline.ts)。[版本请求](../web/src/lib/releases-api.ts)完成后共用一份结果。浏览器在 `sessionStorage` 中缓存 10 分钟。

- 官网的 Nginx 通过 `/releases.json` 缓存启动器仓库的公开发布记录 10 分钟。其他域名直接使用 GitHub Releases API。
- 时间线分别呈现最近五个正式版和预发布版。下载区仅在预发布版比正式版更新时提供该通道。
- 接口不可用时保留内置快照。更新快照时核对标签、发布时间、附件名和字节数，并在两个下载源分别检查 EXE、ZIP 和校验文件。

## 静态部署

构建后发布 `web/dist/` 下的内容。Vite 使用相对资源路径，站内分段通过网址的哈希定位。部署后检查首页、漫游素材和下载区，确保旧链接仍能打开。

如需备案链接，在 `web/.env.local` 中设置 `VITE_ICP_NUMBER` 后重新构建。未设置时隐藏该链接。以 `VITE_` 开头的配置会进入浏览器产物，请只使用可以公开的值。

部署修改版时，将 [site.ts](../web/src/data/site.ts) 的 `websiteRepo` 和 [index.html](../web/index.html) 的网站源码链接指向所运行版本的完整对应源码。许可范围见[版权声明](NOTICE.md)。
