<div align="center">

<a href="https://pcllf.ddzmumo.top/"><img src="web/public/img/logo-web.svg" width="212" alt="PCLLF Web"></a>

# PCL Living Fork Web

[**PCL Living Fork**](https://github.com/DDZmumo/PCL-Living-Fork) 的官网与下载站

*滚一下，拆开工作台。再往前，飞进樱花林里看看。 (｡•̀ᴗ-)✧*

[![启动器正式版](https://img.shields.io/github/v/release/DDZmumo/PCL-Living-Fork?style=flat-square&label=PCLLF&color=3b82f6)](https://github.com/DDZmumo/PCL-Living-Fork/releases/latest)
[![网站许可](https://img.shields.io/badge/Web-AGPL--3.0--only-64748b?style=flat-square)](LICENSE)
[![启动器下载量](https://img.shields.io/github/downloads/DDZmumo/PCL-Living-Fork/total?style=flat-square&label=Downloads&color=3b82f6)](https://pcllf.ddzmumo.top/#download)
[![QQ 交流群](https://img.shields.io/badge/QQ-加入交流群-12B7F5?style=flat-square&logo=tencentqq&logoColor=white)](https://qm.qq.com/q/MX1RivlHeE)

[**打开官网**](https://pcllf.ddzmumo.top/) ·
[开始漫游](https://pcllf.ddzmumo.top/#tour) ·
[查看更新](https://pcllf.ddzmumo.top/#timeline) ·
[下载启动器](https://pcllf.ddzmumo.top/#download) ·
[CNB 国内镜像](https://cnb.cool/ddzmumo/PCL-Living-Fork/-/releases)

<a href="https://pcllf.ddzmumo.top/"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/homepage.jpg">
  <img src="docs/assets/homepage-day.jpg" alt="PCL Living Fork Web 首页，右侧可以切换现代工作台的深浅主题与经典界面" width="100%">
</picture></a>

<sub>点图进入官网。首页的三个窗口可以切换，也可以按住拖动。</sub>

<details>
<summary>展开看看工作台拆解、种子地图和自由飞行</summary>
<br>
<table>
  <tr>
    <td align="center" width="50%"><a href="https://pcllf.ddzmumo.top/#tour/3"><img src="docs/assets/workbench.jpg" alt="工作台控件分层展开" width="100%"></a><br><sub>现代工作台 · 分层展开</sub></td>
    <td align="center" width="50%"><a href="https://pcllf.ddzmumo.top/#anatomy/4"><img src="docs/assets/layers.jpg" alt="选中导航竖栏，显示布局和尺寸" width="100%"></a><br><sub>图层检查 · 导航竖栏</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="https://pcllf.ddzmumo.top/#features/4"><img src="docs/assets/worlds.jpg" alt="功能目录中的种子探索器实机画面" width="100%"></a><br><sub>功能详情 · 种子探索器</sub></td>
    <td align="center" width="50%"><a href="https://pcllf.ddzmumo.top/#tour/10"><img src="docs/assets/flight.jpg" alt="从空中接近樱花树旁的五重塔" width="100%"></a><br><sub>存档预览 · 自由飞行</sub></td>
  </tr>
</table>
</details>

</div>

---

## 这里是 PCLLF Web

想先看看启动器长什么样？在首页选一下**现代深色、现代浅色或经典界面**，然后向下滚动。16 个镜头从启动按钮一路带你逛到皮肤库、种子地图和 LivingAgent。想仔细看哪一步，停下来就好，往回滚还能沿原路退回去。

- **拆开工作台**　到 [第 3 镜](https://pcllf.ddzmumo.top/#tour/3) 点「查看图层」，拖动旋转工作台，单独查看账号卡、竖栏和启动按钮。
- **找一个具体功能**　打开 [全部功能](https://pcllf.ddzmumo.top/#features)，在六个分类里挑选条目。点实机图可以放大，关闭详情就回到原来的镜头。
- **直接下载**　在 [下载页](https://pcllf.ddzmumo.top/#download) 切换 CNB 或 GitHub，获取 EXE、ZIP 和 SHA256 校验文件。启动器运行环境为 Windows x64 和 [.NET 10 桌面运行时](https://dotnet.microsoft.com/download/dotnet/10.0)。

> [!TIP]
> 电脑上可以滚动鼠标或按方向键，手机上直接上下滑动。想把某个镜头分享给朋友，复制当前网址就行。

## 反馈与交流

| 遇到的问题 | 去哪里反馈 |
| --- | --- |
| 网页布局、滚动、图片或下载链接异常 | [网站 Issues](https://github.com/DDZmumo/PCLLF-Web/issues) · 请附上页面地址、浏览器和截图 |
| 启动器登录、模组、游戏启动或崩溃问题 | [启动器 Issues](https://github.com/DDZmumo/PCL-Living-Fork/issues/new/choose) · 按模板提供日志 |
| 日常交流 | [加入 QQ 群](https://qm.qq.com/q/MX1RivlHeE) |

## 本地运行

网站由 [DDZmumo](https://github.com/DDZmumo) 维护，使用 TypeScript、Vite、React 和 Remotion。安装 Node.js 24 后，在仓库根目录执行以下命令。

```sh
cd web
npm ci
npm run dev
```

打开终端输出的本地地址。目录结构、镜头编排、版本同步、测试与静态部署见 [开发指南](docs/DEVELOPMENT.md)。

## 来源与许可

网站原创代码采用 [AGPL-3.0-only](LICENSE)。启动器、图标模块及实机素材的来源与许可范围见 [版权声明](docs/NOTICE.md)，依赖和素材清单见 [第三方声明](docs/THIRD-PARTY-NOTICES.md)。

<div align="center">

[启动器仓库](https://github.com/DDZmumo/PCL-Living-Fork) · [上游 PCL](https://github.com/Meloong-Git/PCL) · [PCL-CE](https://github.com/PCL-Community/PCL-CE) · [PCLSE](https://github.com/Hydrogen-Peroxide/PCL-Symbio-Edition) · [支持原作者龙腾猫跃](https://meloong.com/afd/a/LTCat)

</div>
