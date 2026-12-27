import type { ReleaseChannel } from './releases.ts';

/** One stop on a changelog timeline. */
export interface TimelineEntry {
  tag: string;
  channel: ReleaseChannel;
  publishedAt: string;
  title: string;
  points: string[];
}

/** Stable and pre-release lines are shown separately, newest first in each. */
export type TimelineData = Record<ReleaseChannel, TimelineEntry[]>;

export const TIMELINE_LENGTH = 5;

const stable = (tag: string, publishedAt: string, title: string, points: string[]): TimelineEntry => ({
  tag,
  channel: 'stable',
  publishedAt,
  title,
  points,
});

const preview = (tag: string, publishedAt: string, title: string, points: string[]): TimelineEntry => ({
  tag,
  channel: 'preview',
  publishedAt,
  title,
  points,
});

/** Snapshot of the five latest releases per channel, condensed from their GitHub release notes. */
export const TIMELINE: TimelineData = {
  stable: [
    stable('v1.8.4', '2026-12-27T09:30:00Z', '实例登录与模组星图', ['按实例固定登录方式', '分组收藏与依赖修复']),
    stable('v1.8.3', '2026-12-23T16:51:00Z', '资源更新锁定', ['跨页批量锁定与解锁', '复用模组依赖信息']),
    stable('v1.8.2', '2026-12-23T06:41:54Z', '整合包制作', ['克隆、导出与权限管理', '双界面支持英文']),
    stable('v1.8.1', '2026-12-19T06:04:16Z', '实例选择', ['卡片与紧凑列表', '组合搜索版本和加载器']),
    stable('v1.8.0', '2026-12-18T09:37:16Z', '存档与种子探索', ['地图预览与自由飞行', '可选 LivingAgent 助手']),
  ],
  preview: [
    preview('v1.8.0-pre-1', '2026-12-15T15:31:52Z', '世界预览与助手', ['搜索群系与结构', '助手分析崩溃日志']),
    preview('v1.6.0-pre-4', '2026-11-24T12:47:13Z', 'Java 管理', ['20 个 Java 发行版', '游戏设置可回写全局']),
    preview('v1.6.0-pre-3', '2026-11-22T14:45:15Z', '陶瓦联机', ['房间码一键联机', '长列表分批加载']),
    preview('v1.6.0-pre-2', '2026-11-21T17:30:57Z', '搜索与流畅度', ['多来源搜索先出结果', '重做背景音乐']),
    preview('v1.6.0-pre-1', '2026-11-20T10:48:44Z', '新版 WPF 工作台', ['动态壁纸与磨砂卡片', '皮肤库与外置登录']),
  ],
};
