import { useMemo } from 'react';
import type { CouponStore } from '../mock/coupons';
import { toPremiumOrder } from '../features/order-management/mock/constants';
import PremiumOrderListPage from '../features/order-management/pages/PremiumOrderListPage';
import type { Order } from '../features/order-management/mock/types';
import type { SuitePackageTheme } from '../mock/suitePackageThemes';
import '../features/order-management/pages/order-management.css';

function miniSuiteOrders(): Order[] {
  try {
    const saved = JSON.parse(localStorage.getItem('suite-mini-orders') || '[]') as Array<{ id: string; type: string; name: string; status: string; price: number; createdAt?: string; themeIntro?: string; peopleCount?: string; totalTemplate?: string; totalTemplates?: Record<string, string>; packageThemes?: Array<SuitePackageTheme & { allocatedCents?: number; refunded?: boolean }>; pointStates?: string[] }>;
    return saved.filter(item => item.type === '套票' && item.packageThemes?.length).map(item => {
      const packages = item.packageThemes!;
      const refunded = packages.reduce((sum, theme) => sum + (theme.refunded ? theme.allocatedCents || 0 : 0), 0) / 100;
      const createdAt = item.createdAt || '—';
      return { id: item.id, orderNo: item.id, status: item.status, orderType: '套票订单', theme: item.name, point: packages.map(theme => theme.point).join('、'), user: '—', phone: '—', amount: item.price, expectedAmount: item.price, paidAmount: item.price, refundAmount: refunded, netAmount: item.price - refunded, shareBaseAmount: 0, collectionMode: 'platform', splitMode: 'system', fundingMode: 'offline_settlement', scenicName: packages[0]?.scenic || '—', accountId: 'mini-program', accountName: '小程序用户', accountSource: 'C', channelAccountId: '', channelAccountIds: [], settlementEligible: false, payer: '—', receiverSummary: '—', shootInfo: { themeName: item.name, themeIntro: item.themeIntro, peopleCount: item.peopleCount }, ticketTemplate: item.totalTemplates ? Object.entries(item.totalTemplates).filter(([, value]) => value).map(([orientation, value]) => `${orientation}：${value}`).join('，') : item.totalTemplate, ticketCombinedMediaAvailable: packages.every((theme, index) => !theme.refunded && item.pointStates?.[index] === '已完成'), ticketPoints: packages.map((theme, index) => ({ themeName: theme.name, name: theme.point, route: theme.route, effect: theme.effect, delivery: theme.delivery, clipTemplate: theme.clipTemplate, photoCount: theme.photoCount, rawCount: theme.rawCount, rawDurationSeconds: theme.rawDurationSeconds, mediaAvailable: item.pointStates?.[index] === '已完成', status: theme.refunded ? '已退款' : item.pointStates?.[index] || '待拍摄' })), businessDate: createdAt.slice(0, 10), createdAt, paidAt: '', completedAt: '' };
    });
  } catch { return []; }
}

export default function OrderListPage({ store, initialDetail = false, lockDetail = false }: { store: CouponStore; initialDetail?: boolean; lockDetail?: boolean }) {
  const orders = useMemo(() => { const existing = (store.orders || []).map((order) => toPremiumOrder(order, store)); const ids = new Set(existing.map(order => order.id)); return [...miniSuiteOrders().filter(order => !ids.has(order.id)), ...existing]; }, [store]);
  return <PremiumOrderListPage orders={orders} initialOrderId={initialDetail ? orders.find((order) => order.couponName)?.id : undefined} lockDetail={lockDetail} />;
}
