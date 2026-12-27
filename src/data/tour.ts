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
  { id: 'collection', title: '从收藏安装', line: '一次选好多个资源' },
  { id: 'graph', title: '模组依赖图', line: '查找缺失的前置' },
  { id: 'log', title: '独立游戏日志', line: '跟踪每次启动' },
] as const;

export type SceneId = (typeof SHOTS)[number]['id'];
export const FRAMES_PER_STEP = 60;

export function sceneIndex(id: SceneId): number {
  return SHOTS.findIndex((shot) => shot.id === id);
}
