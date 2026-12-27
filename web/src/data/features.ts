import type { SceneId } from './tour.ts';

/** Feature chapters. Wording condensed from the project README and release notes. */
export interface FeatureItem {
  id: string;
  title: string;
  desc: string;
  tags: string[];
  image: string;
  scenes?: readonly SceneId[];
}

export interface FeatureChapter {
  id: string;
  label: string;
  en: string;
  title: string;
  lead: string;
  items: FeatureItem[];
  more: string[];
}

export const CHAPTERS: readonly FeatureChapter[] = [
  {
    id: 'resources',
    label: '资源',
    en: 'RESOURCES & MODS',
    title: '资源与模组',
    lead: '装之前查冲突，更新时保留选好的版本。',
    items: [
      { id: 'locks', image: 'wpf/locks.webp', title: '锁定资源版本', desc: '点文件旁的小锁，批量更新会跳过它。用「已锁定」筛选，跨页选中模组后可以一起解锁。', tags: ['模组', '资源包', '光影包'] },
      { id: 'graph', image: 'wpf/graph.webp', title: '模组依赖图谱', desc: '查看前置、冲突和信雅互联的桥接关系。禁用模组前，可试算其他副本能否接替。', tags: ['候选版本', '依赖试算'], scenes: ['graph'] },
      { id: 'prereq', image: 'wpf/prereq.webp', title: '启动前补全前置', desc: '启动前列出缺失的必需前置，确认后补齐再启动。', tags: ['兼容版本', '启动前检查'] },
      { id: 'library', image: 'wpf/favorites.webp', title: '从收藏批量安装', desc: '勾选资源和目标实例，按版本与加载器匹配文件。跳过冲突项，共用的前置只下载一次。', tags: ['全局收藏', '兼容性检查'], scenes: ['collection'] },
    ],
    more: ['模组版本替换', '简介翻译', '地图自动解压'],
  },
  {
    id: 'modpacks',
    label: '整合包',
    en: 'MODPACKS & SAFETY',
    title: '整合包制作与更新',
    lead: '先在副本里试，再把改动带回原实例。',
    items: [
      { id: 'clone', title: '克隆与迁移', desc: '克隆时自选存档、截图和服务器列表。迁移前预览差异，启动器会给原实例留一个还原点。', tags: ['独立测试副本', '保留原存档'], image: 'img/clone.png' },
      { id: 'export', title: '导出与玩家权限', desc: '逐项选择导出内容。普通实例可随包附带启动器，在整合包模式中设置隐藏、只读或修改前提醒。', tags: ['ZIP / MRPACK', '可解除限制'], image: 'img/export.png' },
      { id: 'update', image: 'wpf/update.webp', title: '三方差异更新', desc: '更新整合包，保留你改过的配置。', tags: ['逐键合并', '可撤销'] },
      { id: 'restore', image: 'wpf/restore.webp', title: '环境还原点', desc: '改坏了整套恢复，存档进度不回退。', tags: ['更新前自动', '整套恢复'] },
    ],
    more: ['MultiMC / Prism 导入', '首次安装进度'],
  },
  {
    id: 'play',
    label: '体验',
    en: 'PLAY & SETUP',
    title: '启动与联机',
    lead: '打开就能接着玩。',
    items: [
      { id: 'quickplay', scenes: ['launch'], image: 'img/workbench.webp', title: '继续上次的世界', desc: 'Quick Play 直达上次的存档。', tags: ['Quick Play'] },
      { id: 'habits', image: 'wpf/habits.webp', title: '游戏习惯同步', desc: '键位、鼠标、视场角，换包不用重调。', tags: ['跨版本', '同键检查'] },
      { id: 'java', image: 'wpf/java.webp', title: 'Java 管理', desc: '按主版本查看本机 Java，按需筛选并下载适合当前实例的发行版。', tags: ['多发行版', '32 位提示'] },
      { id: 'link', image: 'wpf/link.webp', title: '陶瓦联机', desc: '三步开房，房间码一键复制。', tags: ['分步引导', '自动回退'] },
    ],
    more: ['自定义主页', '离线皮肤与披风'],
  },
  {
    id: 'worlds',
    label: '世界',
    en: 'WORLD PREVIEW',
    title: '存档与种子探索',
    lead: '从一张种子地图，飞到屋檐下。',
    items: [
      { id: 'seed', image: 'wpf/map.webp', title: '查找群系和结构', desc: '在「更多 → 种子探索器」输入种子和版本，切换维度、搜索村庄并标记坐标。未生成区域显示预测结果。', tags: ['坐标定位', '自定义图钉'], scenes: ['seed'] },
      { id: 'world', image: 'wpf/flight.webp', title: '从俯瞰到自由飞行', desc: '从实例的「存档」打开地图，拉近切入 3D，沿着自己建的街道飞一圈。预览时只读取存档。', tags: ['2D / 3D', '已生成区块优先'], scenes: ['world'] },
      { id: 'schematic', image: 'wpf/tower.webp', title: '逐层查看建筑投影', desc: '旋转模型、逐层查看结构，按方块统计备料。支持 Litematica、Sponge 和原版结构文件。', tags: ['硬件加速', 'CPU 回退'], scenes: ['schematic'] },
    ],
    more: ['平滑光照', '模组材质'],
  },
  {
    id: 'appearance',
    label: '界面',
    en: 'INTERFACE',
    title: '两套界面，随时切换',
    lead: '当前实例、收藏、备注和音乐一起带过去。',
    items: [
      { id: 'appearance', title: '现代工作台与经典界面', desc: '在「设置 → 个性化」切换悬浮竖栏与经典顶部导航。两套界面都支持深浅主题和中英文。', tags: ['即时切换', '图片与视频壁纸'], image: 'img/personalization.webp', scenes: ['classic', 'interface', 'wall'] },
      { id: 'instances', title: '卡片与紧凑列表', desc: '在现代工作台搜索实例名，或输入「1.21.11 Fabric」组合筛选。展开原实例就能找到测试副本。', tags: ['分组折叠', '组合搜索'], image: 'img/instances.png' },
      { id: 'skin', image: 'wpf/wardrobe.webp', title: '皮肤库与披风', desc: '在皮肤库挑一套外观，转动角色查看背面。离线角色也能使用本地皮肤和披风。', tags: ['多账号', '离线角色'], scenes: ['account', 'skin'] },
    ],
    more: ['账号卡背景', '音乐可视化', '性能模式'],
  },
  {
    id: 'diagnostics',
    label: '排查',
    en: 'DIAGNOSTICS',
    title: '日志与智能助手',
    lead: '启动失败时，先看发生了什么。',
    items: [
      { id: 'agent', image: 'wpf/answer.webp', title: 'LivingAgent 崩溃分析', desc: '在「更多」中启用助手并选择模型。发送前可编辑报告，确认后由所选模型分析日志、核对模组并给出建议。', tags: ['默认关闭', '支持本地模型'], scenes: ['agent', 'analysis'] },
      { id: 'log', image: 'wpf/log.webp', title: '独立游戏日志', desc: '打开「显示启动日志」，按级别筛选输出，查看 CPU、GPU 和内存占用。需要反馈时可导出运行栈。', tags: ['分色显示', '导出 ZIP'], scenes: ['log'] },
      { id: 'backup', image: 'wpf/backup.webp', title: '备份与崩溃对照', desc: '游戏正常退出或更新前自动备份世界。对比上次成功启动以来的变化，查找可能导致崩溃的改动。', tags: ['自动备份', '崩溃对照'] },
    ],
    more: ['附件与对话管理', '工具操作审批'],
  },
];
