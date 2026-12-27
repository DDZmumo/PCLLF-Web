/** WPF control bounds measured in the promotional project's 1256 × 736 host. */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface LayerSpec {
  id: string;
  code: string;
  name: string;
  en: string;
  rect: Rect;
  explode: { dx: number; dy: number; dz: number };
  summary: string;
  specs: [label: string, value: string][];
}

export const MODEL_SIZE = { w: 1256, h: 736 } as const;

export const LAYERS: readonly LayerSpec[] = [
  {
    id: 'sheet', code: 'L-01', name: '主面板', en: 'WORKSPACE',
    rect: { x: 76.8, y: 9.6, w: 1168.8, h: 716.8 },
    explode: { dx: 0, dy: 0, dz: 0 },
    summary: '选择壁纸后，磨砂面板和控制区会跟随背景取色。',
    specs: [['壁纸', '图片 / 视频'], ['视频上限', '1920 × 1080'], ['外观', '深色 / 浅色']],
  },
  {
    id: 'account', code: 'L-02', name: '账号卡', en: 'ACCOUNT',
    rect: { x: 0, y: 661.6, w: 64, h: 64 },
    explode: { dx: -60, dy: 40, dz: 116 },
    summary: '点击竖栏下的头像切换账号，或为每个角色单独设置卡片背景。',
    specs: [['折叠尺寸', '64 × 64 DIP'], ['头像', '32 DIP'], ['外观', '皮肤与披风']],
  },
  {
    id: 'rail', code: 'L-03', name: '导航竖栏', en: 'NAVIGATION RAIL',
    rect: { x: 0, y: 9.6, w: 64, h: 640 },
    explode: { dx: -76, dy: -8, dz: 210 },
    summary: '从启动切换到下载、收藏或联机。展开竖栏就能看到完整的导航名称。',
    specs: [['宽度', '64 → 168 DIP'], ['导航项', '6 个'], ['下载时', '显示线程用量']],
  },
  {
    id: 'secondary', code: 'L-04', name: '二级面板', en: 'SECONDARY PANEL',
    rect: { x: 100.8, y: 34.4, w: 280, h: 666.4 },
    explode: { dx: 0, dy: 0, dz: 300 },
    summary: '点加号检查和补齐模组依赖，也可以打开独立的游戏日志窗口。',
    specs: [['圆角', '12 DIP'], ['入口', '实例选择 / 设置'], ['布局', '账号 · 实例 · 操作']],
  },
  {
    id: 'instance', code: 'L-05', name: '实例与启动', en: 'LAUNCH',
    rect: { x: 113.6, y: 238.4, w: 254.4, h: 193.6 },
    explode: { dx: 74, dy: -35, dz: 404 },
    summary: '核对实例、游戏版本和加载器后直接启动。',
    specs: [['实例图标', '64 × 64 DIP'], ['启动按钮', '190 × 48 DIP'], ['版本信息', '游戏版本与加载器']],
  },
  {
    id: 'controls', code: 'L-06', name: '控制胶囊', en: 'WINDOW CONTROLS',
    rect: { x: 1128, y: 0, w: 128, h: 48 },
    explode: { dx: 48, dy: -48, dz: 480 },
    summary: '右上角可以切换昼夜外观、最小化或关闭窗口。',
    specs: [['主题', '深色 / 浅色'], ['按钮', '3 个'], ['磨砂', '模糊 24']],
  },
  {
    id: 'recent', code: 'L-07', name: '继续游玩', en: 'QUICK PLAY',
    rect: { x: 115.2, y: 451.2, w: 252, h: 64 },
    explode: { dx: 112, dy: 50, dz: 560 },
    summary: '通过存档封面找到上次的世界，在支持 Quick Play 的版本中直接进入。',
    specs: [['入口', '启动按钮下方'], ['内容', '名称与上次游玩时间'], ['动作', '进入存档']],
  },
];

/** Original WPF captures, shared by the scroll camera and the layer inspector. */
export const SURFACES = [
  { layer: 'sheet', file: 'sheet', x: 0, y: 0, w: 1256, h: 736 },
  { layer: 'account', file: 'AccountCardSurface', x: 0, y: 661.6, w: 64, h: 64 },
  { layer: 'rail', file: 'NavigationSurface', x: 0, y: 9.6, w: 64, h: 640 },
  { layer: 'secondary', file: 'frost', x: 100.8, y: 34.4, w: 280, h: 666.4 },
  { layer: 'secondary', file: 'ContextStrip', x: 113.6, y: 35.2, w: 254.4, h: 70.4 },
  { layer: 'secondary', file: 'PrimaryActions', x: 113.6, y: 648, w: 254.4, h: 52 },
  { layer: 'instance', file: 'Grass', x: 208.8, y: 238.4, w: 64, h: 64 },
  { layer: 'instance', file: 'InstanceNameText', x: 113.6, y: 316.8, w: 254.4, h: 24 },
  { layer: 'instance', file: 'InstanceDescriptionText', x: 113.6, y: 344.8, w: 254.4, h: 17.6 },
  { layer: 'instance', file: 'LaunchButton', x: 145.6, y: 384, w: 190.4, h: 48 },
  { layer: 'controls', file: 'WindowControlsSurface', x: 1128, y: 0, w: 128, h: 48 },
  { layer: 'recent', file: 'recent', x: 115.2, y: 451.2, w: 252, h: 64 },
] as const;

export const SHEET_CLIP = 'inset(1.3% .83% 1.3% 6.11% round 12px)';
