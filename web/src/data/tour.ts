/** The closing shots use complete WPF panels. Paired captures share a viewport. */
export const PANEL_SHOTS = [
  { id: 'collection', title: '分组收藏夹', line: '分类整理，分享清单', file: 'folder-selected', from: 'folder-browser' },
  { id: 'graph', title: '模组星图', line: '追溯前置与关联项目', file: 'star-map', from: 'star-map-wide' },
  { id: 'log', title: '独立游戏日志', line: '跟踪每次启动', file: 'log' },
  { id: 'repair', title: '依赖修复', line: '确认方案，复查结果', file: 'repair-verified', from: 'repair-plan' },
  { id: 'login', title: '实例登录', line: '按实例固定登录方式', file: 'instance-login' },
  { id: 'java', title: 'Java 更新', line: '逐项检查本机版本', file: 'java-update' },
  { id: 'network', title: '联机诊断', line: '入房前评估直连条件', file: 'network' },
] as const;

/** One period of the PV wall. The normal workbench starts at the centre of row zero. */
export const WALL_ROWS = [
  ['wall26', 'wall14', 'wall19', 'workbench', 'wall5', 'wall8', 'wall10'],
  ['wall16', 'wall11', 'wall9', 'wall2', 'wall0', 'wall13', 'wall15'],
  ['wall24', 'wall20', 'wall25', 'wall12', 'wall3', 'wall6', 'wall1'],
  ['wall17', 'wall21', 'wall4', 'wall22', 'wall18', 'wall23', 'wall7'],
] as const;

/** A stop is a camera pose, never an independently playing clip. */
export const SHOTS = [
  { id: 'classic', title: '经典界面', line: '熟悉的顶部导航' },
  { id: 'interface', title: '现代工作台', line: '从竖栏切换页面' },
  { id: 'layers', title: '拆开工作台', line: '每一层各就各位' },
  { id: 'rail', title: '常用功能', line: '就在手边' },
  { id: 'launch', title: '选好版本', line: '一键启动' },
  { id: 'wall', title: '换张壁纸', line: '界面随之换色' },
  { id: 'account', title: '多个账号', line: '轻松切换' },
  { id: 'skin', title: '打开皮肤库', line: '今天穿哪一件？' },
  { id: 'seed', title: '种子探索', line: '在地图上选个家' },
  { id: 'world', title: '从俯瞰到飞行', line: '走近你的世界' },
  { id: 'schematic', title: '投影预览', line: '逐层查看建筑' },
  { id: 'agent', title: 'LivingAgent', line: '让予生排查崩溃' },
  { id: 'analysis', title: '读日志，查模组', line: '看看问题出在哪' },
  ...PANEL_SHOTS,
] as const;

export type SceneId = (typeof SHOTS)[number]['id'];
export const FRAMES_PER_STEP = 60;

export function sceneIndex(id: SceneId): number {
  return SHOTS.findIndex((shot) => shot.id === id);
}
