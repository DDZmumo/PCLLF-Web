# PCL Living Fork 展示站

[访问官网](https://pcllf.ddzmumo.top) · [启动器仓库](https://github.com/DDZmumo/PCL-Living-Fork) · [网站代码许可](LICENSE)

PCL Living Fork（PCLLF）的单页展示站。首屏可切换现代和经典界面。向下滚动进入逐镜漫游，最后一镜之后直接展示更新和下载。顶部「全部功能」可随时打开功能目录。

- TypeScript（strict）与 Vite 构建。React 和 Remotion 负责漫游时间轴，CSS 3D 负责可拖动的工作台拆解。
- 交互参考 [the-masses-travels](https://github.com/Funkierry/the-masses-travels) 的图纸式标注、结构展开与检查面板，具体实现是为启动器重写的。

## 开发

```powershell
npm install
npm run dev        # http://127.0.0.1:5173
npm test           # 单元测试（node:test）
npm run build      # 类型检查 + 生产构建，输出到 dist/
npm run preview    # 预览 dist/
```

`vite.config.ts` 里的 `base: './'` 让 `dist/` 可以直接部署到任意子路径，例如 GitHub Pages、CNB Pages 或 CDN 目录。

如需在页脚显示备案链接，在项目根目录的 `.env.local` 中设置 `VITE_ICP_NUMBER` 为本站备案号，重新构建即可。未设置时隐藏该链接。

## 页面结构与交互

| 分段 | 步数 | 内容 |
| --- | --- | --- |
| 00 序章 | 1 | 现代深色、现代浅色和经典界面预览，下载与漫游入口 |
| 01 漫游 | 16 | WPF 实机画面与分层控件，滚轮按镜头前进、倒退，也可直接选择镜头 |
| 02 更新 | 1 | 正式版、预发布版两条时间线，各取最近五个版本 |
| 03 下载 | 1 | 正式版、比正式版更新的预发布版（如有）、CNB / GitHub 下载源、链接与署名 |

漫游中可按需打开「查看图层」或「功能详情」。图层检查器可查看七组控件和规格，功能目录包含六类功能与实机大图。关闭详情后回到原来的镜头。

- **分段滑动**（`src/core/pager.ts`）：连续的一串滚轮事件按一次手势处理，触控板惯性不会连跳好几步。指针所在的 `[data-scroll]` 区域如果还能继续滚动，就交给原生滚动，滚到边缘后再翻页。键盘支持 ↑ ↓ ← → / PageUp / PageDown / 空格 / Home / End。
- **深链**：地址栏会同步当前位置，例如 `#anatomy/4` 打开第 3 层「导航竖栏」，`#features/4` 打开「存档与种子探索」，`#timeline` 打开更新时间线。
- **3D 模型**（`src/launcher/`）：每一步对应一个相机姿态（`poses.ts`，纯函数并有测试），由阻尼弹簧插值（`lib/spring.ts`），中途改目标也能平滑衔接。按住拖动可以旋转，鼠标移动有轻微视差。
- 打开 `#tour/9` 可直接定位到种子探索。开启「减少动态效果」时，滚轮直接定位到下一个镜头的定格画面。

## 改内容

| 要改的 | 文件 |
| --- | --- |
| 拆解的七层：名称、说明、规格、位置、展开方向 | `src/data/layers.ts` |
| 控件原始坐标与图层装配 | `src/data/layers.ts`、`src/launcher/mockup.ts` |
| 功能章节文案 | `src/data/features.ts` |
| 镜头、滚轮定位和运镜 | `src/data/tour.ts`、`src/sections/tour.tsx`、`src/sections/composition.tsx` |
| 功能实机图与放大预览 | `src/sections/features.ts`、`src/sections/preview.ts` |
| 外部链接 | `src/data/site.ts` |
| 内置版本快照 | `src/data/releases.ts` |
| 更新时间线快照（正式版、预发布版各五个） | `src/data/timeline.ts` |

**版本数据**　下载区先显示 `releases.ts` 的快照，再与时间线共用一次版本请求。线上域名 `pcllf.ddzmumo.top` 的 Nginx 通过 `/releases.json` 缓存 GitHub 公开发布记录 10 分钟，其他环境直接请求 GitHub API。浏览器在 sessionStorage 缓存 10 分钟。时间线按正式版、预发布版各取最近五个，已知版本沿用 `timeline.ts` 的措辞，新版本取 Release 正文的第一个标题和前两条要点。接口不可用时保留内置快照。

下载直链按启动器更新器校验的格式拼接：

- GitHub：`https://github.com/DDZmumo/PCL-Living-Fork/releases/download/<tag>/<文件名>`
- CNB：`https://cnb.cool/ddzmumo/PCL-Living-Fork/-/releases/download/<tag>/<文件名>`

## 素材

`public/img/` 下的素材取自 PCL2 仓库：

- `wallpaper-night*.webp`：`modern/Main/Images/Branding/DefaultBackgroundNight.png` 缩放后转成 WebP
- `logo-light.svg`：`docs/assets/pcllf-preview-dark.svg`
- `icon-256.png` / `favicon-64.png` / `apple-touch-icon.png`：`LivingPCL-256.png`
- `block-*.png`：`modern/Main/Images/Blocks/`

首页、漫游及拆解使用 PCLLF 宣传片工程的 WPF 窗口、控件和世界预览素材。工作台按 1256 × 736 的原始采集坐标组装。资源锁定、依赖检查、整合包更新、还原点、设置同步、Java、陶瓦联机与备份页面由启动器 1.8.3 的 WPF 控件在隔离环境中渲染。账号、会话和资源列表使用示例数据。

## 许可与署名

本仓库的原创网站源代码和测试采用 GNU Affero General Public License 第 3 版（`AGPL-3.0-only`）。许可全文见 [LICENSE](LICENSE)。如修改网站并通过网络向用户提供交互服务，请依第 13 条向用户显著提供所运行版本的完整对应源码。部署自己的版本时，请同步更新下载页和 `index.html` 中的网站源码链接。

- [图标模块](src/lib/icons.ts) 中的启动器图形路径来自 [GlassLauncherView.xaml](https://github.com/DDZmumo/PCL-Living-Fork/blob/v1.8.3/modern/Main/Glass/GlassLauncherView.xaml)，该模块保留 MPL-2.0 许可。Copyright © 2026 PCL Living Fork contributors. [MPL-2.0 全文](https://www.mozilla.org/MPL/2.0/)
- `public/` 中的界面截图、图层、壁纸、皮肤、图标和标识沿用各自的版权与使用条件，网站代码的 AGPL 授权不涵盖这些素材。再利用时请分别确认相关权利。原作 Plain Craft Launcher 由龙腾猫跃及原项目贡献者开发，版权归成都瓜皮龙科技有限公司。参见 [PCL 原项目许可](https://github.com/Meloong-Git/PCL/blob/main/LICENCE) 与 [PCLLF 来源和版权声明](https://github.com/DDZmumo/PCL-Living-Fork/blob/v1.8.3/NOTICE.md)。
- npm 依赖按各自许可使用。React 与 React DOM 使用 MIT 许可，`remotion` 和 `@remotion/player` 使用 [Remotion License](https://www.remotion.dev/docs/license)。使用、打包或再分发这些依赖时，请核对所安装版本的许可条件。

## 目录

```text
index.html               入口与 noscript 下载链接
public/img/              品牌和界面素材
public/wpf/              启动器实机页面和控件图层
src/main.ts              组装分段、全局框架（顶栏 / 底部分段导航 / 右侧步进刻度）与 3D 模型
src/core/                分段步进（steps.ts）与输入处理（pager.ts）
src/launcher/            3D 启动器：各层 DOM、姿态计算、渲染与引线
src/sections/            序章、漫游、拆解、功能章节、更新和下载
src/data/                文案、图层规格、版本、链接
src/lib/                 DOM / 图标 / 阻尼弹簧 / 版本比较 / 发布 API / 格式化
src/styles/              设计变量、框架、模型、分段、图版、下载
tests/                   单元测试
```
