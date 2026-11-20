import lotusVideo from '../assets/nfc-demo.mp4';
import lotusPoster from '../assets/nfc-poster.jpg';
import bridgeVideo from '../assets/nfc-bridge.mp4';
import bridgePoster from '../assets/nfc-bridge-poster.jpg';
import mountainVideo from '../assets/nfc-mountain.mp4';
import mountainPoster from '../assets/nfc-mountain-poster.jpg';

// 本地影像由项目现有图片制作；封面、名称与影像配对，寄语 ID 保持稳定。
export const nfcCollections = [
  { id: '001', name: '荷风入画', place: '湖畔，荷塘', date: '2026.10.18', seal: '荷塘', description: '风从荷叶间穿过，把湖畔的这一刻，留在记忆里。', video: lotusVideo, poster: lotusPoster },
  { id: '002', name: '画桥听风', place: '湖畔，石桥', date: '2026.10.12', seal: '画桥', description: '树影掩映着石桥，水面映着天光，沿途的风景有了回声。', video: bridgeVideo, poster: bridgePoster },
  { id: '003', name: '山间漫步', place: '山间，观景步道', date: '2026.09.26', seal: '山径', description: '沿石阶走进青山，在层层山色之间，慢慢收藏这一程。', video: mountainVideo, poster: mountainPoster },
];
export const nfcMessageKey = 'nfc-travel-messages-v1';
export type TravelMessages = Record<string, string>;
export function readTravelMessages(): TravelMessages {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(nfcMessageKey) || '{}');
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {};
    return Object.fromEntries(Object.entries(saved).filter(([id, value]) => nfcCollections.some(item => item.id === id) && typeof value === 'string' && value.length <= 120));
  } catch { return {}; }
}
