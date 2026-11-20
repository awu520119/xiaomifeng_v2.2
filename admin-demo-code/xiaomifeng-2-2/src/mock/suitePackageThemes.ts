import bridgeSample from '../assets/nfc-bridge.mp4';
import lakeSample from '../assets/nfc-demo.mp4';
import mountainSample from '../assets/nfc-mountain.mp4';

// Independent demo data: the existing theme list does not include fulfilment configuration.
export type SuitePackageTheme = {
  id: string;
  name: string;
  scenic: string;
  point: string;
  route: string;
  effect: string;
  price: number;
  delivery: string[];
  sample?: { url: string; type: string };
  orientations?: ('横屏' | '竖屏')[];
  samples?: Partial<Record<'横屏' | '竖屏', { url: string; type: string }>>;
  clipTemplate?: string;
  photoCount?: number;
  rawCount?: number;
  rawDurationSeconds?: number;
};

export const suitePackageThemes: SuitePackageTheme[] = [
  { id: 'package-bridge', samples: { 横屏: { url: bridgeSample, type: 'video/mp4' }, 竖屏: { url: lakeSample, type: 'video/mp4' } }, orientations: ['横屏', '竖屏'], sample: { url: bridgeSample, type: 'video/mp4' }, name: '烟雨画桥旅拍套餐', scenic: '云湖景区', point: '烟雨画桥', route: '画桥穿越航线', effect: '桥面穿越', price: 49, delivery: ['智能精剪', '精选照片', '原片素材'], clipTemplate: '云上环绕模板', photoCount: 8, rawCount: 2, rawDurationSeconds: 95 },
  { id: 'package-view', sample: { url: mountainSample, type: 'video/mp4' }, name: '云顶观景台旅拍套餐', scenic: '云湖景区', point: '云顶观景台', route: '观景台拉升航线', effect: '观景台拉升', price: 59, delivery: ['智能精剪', '原片素材'], clipTemplate: '电影感拉升模板', rawCount: 2, rawDurationSeconds: 95 },
  { id: 'package-lake', samples: { 横屏: { url: lakeSample, type: 'video/mp4' }, 竖屏: { url: mountainSample, type: 'video/mp4' } }, orientations: ['横屏', '竖屏'], sample: { url: lakeSample, type: 'video/mp4' }, name: '湖心栈道旅拍套餐', scenic: '云湖景区', point: '湖心栈道', route: '湖心拉升航线', effect: '湖面环绕', price: 39, delivery: ['智能精剪', '精选照片'], clipTemplate: '湖面穿越模板', photoCount: 9 },
  { id: 'package-zhuozheng', sample: { url: lakeSample, type: 'video/mp4' }, name: '拙政园旅拍套餐', scenic: '苏州园林', point: '拙政园', route: '园林环绕航线', effect: '园林环绕', price: 38, delivery: ['智能精剪', '精选照片'], clipTemplate: '云上环绕模板', photoCount: 8 },
  { id: 'package-liuyuan', sample: { url: bridgeSample, type: 'video/mp4' }, name: '留园旅拍套餐', scenic: '苏州园林', point: '留园', route: '留园拉升航线', effect: '留园拉升', price: 38, delivery: ['智能精剪', '精选照片'], clipTemplate: '原地转圈模板', photoCount: 8 },
];
