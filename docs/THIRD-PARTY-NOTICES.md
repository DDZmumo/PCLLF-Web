# 第三方组件与素材

[返回版权声明](NOTICE.md) · [网站源码](../web/) · [依赖锁文件](../web/package-lock.json)

## 运行时依赖

| 组件 | 当前版本 | 许可与来源 |
| --- | --- | --- |
| React、React DOM | 19.3.1 | [MIT](licenses/React-MIT.txt) · [React 项目](https://github.com/facebook/react) |
| Scheduler | 0.28.0 | [MIT](licenses/React-MIT.txt) · [Scheduler](https://github.com/facebook/react/tree/main/packages/scheduler) |
| Remotion、@remotion/player | 4.0.550 | [随包许可](licenses/Remotion.md) · [Remotion 使用条件](https://www.remotion.dev/docs/license) |

Remotion 使用独立许可，免费使用资格取决于使用主体和用途。构建或分发包含 Remotion 的版本时，应同时核对其许可条件。开发工具和完整依赖版本见 [package.json](../web/package.json) 与 [package-lock.json](../web/package-lock.json)。

## 图形与界面

| 素材 | 来源 |
| --- | --- |
| [网站标识](../web/public/img/logo-web.svg) | PCLLF 原标识与网站专用的 Web 字样，支持浅色和深色背景 |
| [单色标识](../web/public/img/logo-light.svg)、网站图标和内置背景 | [启动器品牌资源](https://github.com/DDZmumo/PCL-Living-Fork/tree/v1.8.3/modern/Main/Images/Branding) 与 [深色预览标识](https://github.com/DDZmumo/PCL-Living-Fork/blob/v1.8.3/docs/assets/pcllf-preview-dark.svg) |
| `block-*.png` | [启动器方块图标](https://github.com/DDZmumo/PCL-Living-Fork/tree/v1.8.3/modern/Main/Images/Blocks) |
| [SVG 路径代码](../web/src/lib/icons.ts) | 部分来自 [GlassLauncherView.xaml](https://github.com/DDZmumo/PCL-Living-Fork/blob/v1.8.3/modern/Main/Glass/GlassLauncherView.xaml)，保留 [MPL-2.0](licenses/MPL-2.0.txt) |
| [窗口、控件、地图与投影预览](../web/public/wpf/) | PCLLF 的实机采集和 WPF 渲染素材，详见[界面与素材](NOTICE.md#界面与素材) |

网站分层拆解和引线标注的交互设计参考了 [the-masses-travels](https://github.com/Funkierry/the-masses-travels)。启动器与 PCL-CE、PCLSE 等项目的关系见 [PCLLF 来源记录](https://github.com/DDZmumo/PCL-Living-Fork/blob/main/NOTICE.md)。

## 普通版 1.8.4 实机画面

[实机素材目录](../web/public/wpf/)中的下列图片来自启动器的 WPF 控件。原始截图按网站展示尺寸转为 WebP。功能说明对应 [1.8.4 正式版](https://github.com/DDZmumo/PCL-Living-Fork/releases/tag/v1.8.4)。

| 文件 | 采集内容及数据来源 |
| --- | --- |
| `folder-browser.webp`、`folder-selected.webp` | 收藏夹侧栏、分组筛选和多选操作。使用示例分组及本地模组包中的项目图标 |
| `star-map.webp`、`star-map-wide.webp` | [模组星图实机检查](https://github.com/DDZmumo/PCL-Living-Fork/blob/v1.8.4/tests/PCLLF.Native.Facade.Tests/ModStarRelationChecks.cs)中以 [AppleSkin](https://modrinth.com/mod/appleskin) 为起点的公开查询结果，节点上限分别为 50 和 100 |
| `repair-plan.webp`、`repair-verified.webp` | LivingAgent 修复方案和依赖复查结果，使用隔离测试会话 |
| `instance-login.webp`、`java-update.webp`、`network.webp` | 实例登录方式、本机运行时更新和陶瓦联机网络诊断，使用示例角色与测试响应 |
| `visual-profiles.webp`、`visibility.webp` | 个性化设置中的视觉效果与功能隐藏控件 |

## 双子特别版专题

[专题素材目录](../web/public/neuro-assets/)中的启动器画面来自 [NeurosamaTheme 分支](https://github.com/DDZmumo/PCL-Living-Fork/tree/NeurosamaTheme)。相关来源见[主题素材说明](https://github.com/DDZmumo/PCL-Living-Fork/blob/neuro-v1.0/modern/NeuroAssets/README.md)和[主题鸣谢清单](https://github.com/DDZmumo/PCL-Living-Fork/blob/neuro-v1.0/modern/Main/NeuroScene/NeuroCredits.cs)。

| 文件 | 原始素材 |
| --- | --- |
| `brand.png` | 特别版启动页同款 PCLLF × Neuro-sama 双标，原文件为 [neuro-brand-dark.png](https://github.com/DDZmumo/PCL-Living-Fork/blob/neuro-v1.0/docs/assets/neuro-brand-dark.png) |
| `composition.webp`、`machine-love.webp` | 特别版工作台实机图 [neuro-packed-composition.png](https://github.com/DDZmumo/PCL-Living-Fork/blob/neuro-v1.0/docs/assets/neuro-packed-composition.png) 和 [neuro-packed-machine.png](https://github.com/DDZmumo/PCL-Living-Fork/blob/neuro-v1.0/docs/assets/neuro-packed-machine.png)，转为 WebP |
| `music.webp`、`catalogue.webp` | Neuro Music 本地音乐和在线曲库的开发版 WPF 截图，取自 `CatalogPreview/capture/` 中的 `neuro-music.png` 和 `neuro-catalog.png`，使用示例数据 |
| `welcome.webp` | 特别版首次启动引导的欢迎页实机截图 `neuro-guide-welcome.png` |
| `composition.webm`、`machine-love.webm` | 通过[原生预览入口](https://github.com/DDZmumo/PCL-Living-Fork/blob/neuro-v1.0/tests/PCLLF.Native.Facade.Tests/NeuroPackedChecks.cs)逐帧采集的 WPF 工作台。包含启动卡片、双子桌宠和窗口边缘的图层，均无音轨 |
| `neuro-logo.png`、`evil-logo.png` | Vedal AI 的 [Neuro-sama 字标](https://github.com/DDZmumo/PCL-Living-Fork/blob/neuro-v1.0/modern/Main/NeuroScene/NeuroLogo.png)和 [Evil Neuro 字标](https://vedal.ai/img/logo-evil-neuro/evil-simple.png) |
| `neuron-heart.png`、`eviling-tutel.png` | 桌宠原图 `neuron/shime29.png` 和 `eviling/tutel1.png`，仅更改文件名 |
| `neuron.png`、`eviling.png` 及对应的 `-pat.png` | [双子桌宠](https://github.com/DDZmumo/PCL-Living-Fork/tree/neuro-v1.0/modern/NeuroAssets/Content/Companions) 的 `shime1.png` 和 `shime1pat.png`，仅更改文件名 |
| `hug.png` | Eviling 桌宠的[原始 PNG 帧 hug06.png](https://github.com/DDZmumo/PCL-Living-Fork/blob/neuro-v1.0/modern/NeuroAssets/Content/Companions/eviling/hug06.png)，仅更改文件名 |

### 角色与壁纸

Neuro-sama、Evil Neuro 及相关标志归各自权利人所有。感谢 [Vedal AI](https://vedal.ai/) 和社区创作者。两套场景的原画由意念艾特感叹号 [@lingyouzzz](https://x.com/lingyouzzz) 绘制，动态制作由逆时针系 [@_shinbaru](https://x.com/_shinbaru) 完成。原作品见 Steam 创意工坊的[《你的构成》](https://steamcommunity.com/sharedfiles/filedetails/?id=3853784226)和[《Machine Love》](https://steamcommunity.com/sharedfiles/filedetails/?id=3523482736)。专题展示启用这些壁纸后的启动器静态和动态预览。

### 桌宠

[Paccha](https://linktr.ee/paccha_) 绘制 Neuron 与 Eviling，@promote. 和 @dalekcraft 制作原始配置，qingchenyouforcc 维护 [NeurolingsCE-Qt](https://github.com/qingchenyouforcc/NeurolingsCE-Qt) 的[素材目录](https://github.com/qingchenyouforcc/NeurolingsCE-Mascots-Staging)。目录将两个素材包标为 [CC BY-NC-SA 4.0（署名、非商业性使用、相同方式共享）](https://creativecommons.org/licenses/by-nc-sa/4.0/)。[原始署名全文](licenses/NeurolingsCE-CREDITS.txt)随本仓库保留。

## 壁纸墙中的整合包

下表按宣传片采集工程记录对应的整合包名称和图标来源。链接指向整合包项目，背景插画和图标可能具有不同的权利人。

| 窗口素材 | 整合包项目 |
| --- | --- |
| `wall0.webp` | [Sodium Plus](https://modrinth.com/modpack/sodiumplus) |
| `wall1.webp` | [Haste](https://modrinth.com/modpack/plo) |
| `wall2.webp` | [Additive](https://modrinth.com/modpack/additive) |
| `wall3.webp` | [Vanilla Perfected](https://modrinth.com/modpack/vanilla-perfected) |
| `wall4.webp` | [Homestead](https://modrinth.com/modpack/homestead) |
| `wall5.webp` | [Aged](https://modrinth.com/modpack/aged) |
| `wall6.webp` | [Fresh & Smooth](https://modrinth.com/modpack/fresh-smooth) |
| `wall7.webp` | [Elysium Days](https://modrinth.com/modpack/elysium-days) |
| `wall8.webp` | [Aged](https://modrinth.com/modpack/aged) |
| `wall9.webp` | [Prominence II](https://modrinth.com/modpack/prominence-2-fabric) |
| `wall10.webp` | [Adrenaline](https://modrinth.com/modpack/adrenaline) |
| `wall11.webp` | [Better MC · Fabric](https://modrinth.com/modpack/better-mc-fabric-bmc2) |
| `wall12.webp` | [Create+](https://modrinth.com/modpack/create_plus) |
| `wall13.webp` | [Performium](https://modrinth.com/modpack/performium-was-taken) |
| `wall14.webp` | [Vulkan Optimized](https://modrinth.com/modpack/vulkan-optimized) |
| `wall15.webp` | [XPlus PerioTable Modpack (Fabric)](https://modrinth.com/modpack/xplus-2.0-modpack-global) |
| `wall16.webp` | [Sodium Plus](https://modrinth.com/modpack/sodiumplus) |
| `wall17.webp` | [Prominence II](https://modrinth.com/modpack/prominence-2-fabric) |
| `wall18.webp` | [Spunky Boost](https://modrinth.com/modpack/spunky-boost) |
| `wall19.webp` | [最小的机械动力](https://modrinth.com/modpack/minimalcreate) |
| `wall20.webp` | [Better MC · Fabric](https://modrinth.com/modpack/better-mc-fabric-bmc2) |
| `wall21.webp` | [Remarkably Optimized](https://modrinth.com/modpack/remarkably) |
| `wall22.webp` | [Create+](https://modrinth.com/modpack/create_plus) |
| `wall23.webp` | [ArdaCraft](https://modrinth.com/modpack/ardacraft) |
| `wall24.webp` | [Additive](https://modrinth.com/modpack/additive) |
| `wall25.webp` | [Vulkan Optimized](https://modrinth.com/modpack/vulkan-optimized) |
| `wall26.webp` | [Vanilla Perfected](https://modrinth.com/modpack/vanilla-perfected) |
