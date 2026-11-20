import { suitePackageThemes } from '../../mock/suitePackageThemes';
import type { SuitePackageTheme } from '../../mock/suitePackageThemes';
import { allocatePaidAmount } from './refund';

type LegacyPoint = { route?: string; effect?: string; files?: unknown[] };
type LegacyConfig = {
  scenic?: string;
  selectedPoints?: string[];
  selectedThemes?: string[];
  selectedThemeSnapshots?: SuitePackageTheme[];
  points?: Record<string, LegacyPoint>;
};

// A route must match as well as its point: a point may have several themes.
export function migrateSuiteConfig<T extends LegacyConfig>(config: T): T {
  if (config.selectedThemeSnapshots?.length || !config.selectedPoints?.length) return config;
  const matches = config.selectedPoints.map(key => {
    const point = key.split('@@')[0];
    return suitePackageThemes.find(item => item.scenic === config.scenic && item.point === point && item.route === config.points?.[key]?.route);
  });
  if (matches.some(item => !item) || new Set(matches.map(item => item?.id)).size !== matches.length) return config;
  const snapshots = matches as SuitePackageTheme[];
  return { ...config, selectedThemes: snapshots.map(item => item.id), selectedThemeSnapshots: snapshots };
}

export type LegacySuiteOrder = {
  type: string;
  points: string[];
  price: number;
  status: string;
  shootingPoint?: string;
  productionStartedAt?: number;
  packageThemes?: Array<SuitePackageTheme & { allocatedCents: number; refunded: boolean; refundUnavailable?: boolean }>;
};

export function migrateSuiteOrder<T extends LegacySuiteOrder>(order: T, allowDemoAllocation = false): T {
  if (order.type !== '套票' || order.packageThemes?.length || !order.points.length || order.shootingPoint || order.productionStartedAt) return order;
  const snapshots = order.points.map((label, index) => {
    const match = label.match(/^(.*?)（(.*?)）$/);
    const point = match?.[1] || label;
    const route = match?.[2];
    const candidates = suitePackageThemes.filter(item => item.point === point && (!route || item.route === route));
    // Only use a matching example if the old record contains enough information to identify it.
    const known = route && candidates.length === 1 ? candidates[0] : undefined;
    return known || { id: `legacy-${index}-${point}`, name: point, scenic: '', point, route: route || '', effect: '', price: 0, delivery: [] };
  });
  const canAllocate = allowDemoAllocation && snapshots.every(item => item.price > 0);
  const allocations = canAllocate ? allocatePaidAmount(Math.round(order.price * 100), snapshots.map(item => Math.round(item.price * 100))) : snapshots.map(() => 0);
  return { ...order, packageThemes: snapshots.map((item, index) => ({ ...item, allocatedCents: allocations[index], refunded: order.status === '已退款', refundUnavailable: !canAllocate })) };
}
