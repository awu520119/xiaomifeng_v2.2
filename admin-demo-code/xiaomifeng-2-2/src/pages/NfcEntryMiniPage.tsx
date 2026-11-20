import { useState } from 'react';
import { ArrowLeftOutlined, WifiOutlined, CompassOutlined } from '@ant-design/icons';
import { nfcExperience, nfcExperienceKey, nfcScenarios, readNfcStage, type NfcStage } from '../mock/nfcExperience';
import './ticket-mini.css';
import './nfc-entry.css';

export default function NfcEntryMiniPage() {
  const [stage, setStage] = useState<NfcStage>(readNfcStage);
  const [linkType, setLinkType] = useState<'experience' | 'video'>('experience');
  const [entered, setEntered] = useState(false);
  const update = (value: NfcStage) => { setStage(value); localStorage.setItem(nfcExperienceKey, value); };
  const choose = (value: string) => { setEntered(false); setLinkType(value === 'video' ? 'video' : 'experience'); if (value !== 'video') update(value as NfcStage); };
  const destination = linkType === 'video' ? '原有景区视频查看页面' : stage === 'unclaimed' ? '对应体验券领取页' : stage === 'unused' ? '对应体验券详情页' : '体验券所属景区的「我的视频」页面';
  return <div className="nfc-entry-prototype">
    <aside className="nfc-demo-controls"><strong>NFC 入口分流演示</strong><label>碰卡场景<select aria-label="碰卡场景" value={linkType === 'video' ? 'video' : stage} onChange={event => choose(event.target.value)}>{nfcScenarios.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label><button onClick={() => setEntered(true)}>模拟碰一碰</button><p>场景控制仅供原型演示。体验券状态在本地保存，重复碰卡按当前状态分流。</p><small>当前卡片：{nfcExperience.cardId}<br/>链接类型：{linkType === 'video' ? '原有视频链接' : '体验券链接'}</small></aside>
    <div className="ticket-mini-page"><div className="ticket-mini-frame nfc-entry-screen"><div className="nfc-entry-status">10:10 <span>▮▮▮ 4G ▰</span></div><header><button aria-label="返回" disabled={!entered} onClick={() => setEntered(false)}><ArrowLeftOutlined /></button><strong>{entered ? '分流结果' : '碰一碰'}</strong><span>••• ◉</span></header>
    {!entered ? <div className="nfc-entry-wait"><WifiOutlined /><h1>碰一碰，开启旅程</h1><p>请使用画布外的演示操作模拟碰卡</p></div> : <div className="nfc-entry-wait"><CompassOutlined /><p>碰一碰后跳转至</p><h1>{destination}</h1></div>}
    </div></div>
  </div>;
}
