export type NfcStage = 'unclaimed' | 'unused' | 'used';
export const nfcExperienceKey = 'nfc-experience-entry-demo-v1';
export const nfcExperience = {
  cardId: 'NFC-EX-001', couponId: 'NFC-COUPON-001', orderId: 'NFC-ORDER-001',
  scenic: '烟雨画桥景区', name: '烟雨画桥旅拍体验券', benefit: '一次旅拍体验', point: '烟雨画桥',
  scope: '烟雨画桥旅拍主题', validityDays: 30,
};
export const nfcScenarios: Array<{ value: NfcStage | 'video'; label: string }> = [
  { value: 'video', label: '原有视频链接' }, { value: 'unclaimed', label: '体验券未领取' },
  { value: 'unused', label: '已领取未使用' }, { value: 'used', label: '已使用' },
];
export function readNfcStage(): NfcStage {
  try { const stage = localStorage.getItem(nfcExperienceKey); return ['shooting', 'producing', 'completed'].includes(stage || '') ? 'used' : nfcScenarios.some(item => item.value === stage && stage !== 'video') ? stage as NfcStage : 'unclaimed'; } catch { return 'unclaimed'; }
}
