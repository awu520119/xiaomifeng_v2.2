import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeftOutlined, ArrowRightOutlined, EditOutlined, PlayCircleOutlined } from '@ant-design/icons';
import { nfcCollections, nfcMessageKey, readTravelMessages, type TravelMessages } from '../mock/nfcCollections';
import { keepsakePalette } from '../theme';
import './mini/mini.css';
import './nfc-keepsake.css';

type Collection = typeof nfcCollections[number];
function MessageEditor({ item, initial, onClose, onSave }: { item: Collection; initial: string; onClose: () => void; onSave: (value: string) => boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [value, setValue] = useState(initial);
  const [discard, setDiscard] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { dialog.current?.showModal(); }, []);
  const close = () => value !== initial ? setDiscard(true) : onClose();
  return <dialog className="keepsake-editor" ref={dialog} aria-labelledby="message-title" onCancel={event => { event.preventDefault(); close(); }}>
    <form onSubmit={event => { event.preventDefault(); if (onSave(value.trim())) onClose(); else setError('暂时无法保存，请稍后重试。'); }}>
      <h2 id="message-title">留一句旅行寄语</h2><p>{item.name} / {item.date}</p>
      <label htmlFor="travel-message">这一刻，你想记住什么？</label><textarea id="travel-message" autoFocus rows={5} maxLength={120} value={value} onChange={event => { setValue(event.target.value); setError(''); setDiscard(false); }} placeholder="写下此刻的心情……" aria-describedby="message-help message-count"/>
      <div className="keepsake-editor-meta"><span id="message-help">清空后保存，即可移除寄语。</span><span id="message-count">{value.length}/120</span></div>
      {error && <p role="alert" className="keepsake-error">{error}</p>}
      {discard ? <div className="keepsake-discard" role="alert"><p>要放弃尚未保存的寄语吗？</p><button type="button" onClick={()=>setDiscard(false)}>继续编辑</button><button type="button" onClick={onClose}>放弃修改</button></div> : <div className="keepsake-editor-actions"><button type="button" onClick={close}>取消</button><button type="submit">保存寄语</button></div>}
    </form>
  </dialog>;
}

export default function NfcCollectionMiniPage({ directVideo = false, onExit }: { directVideo?: boolean; onExit?: () => void } = {}) {
  const [params] = useSearchParams();
  const initialView = directVideo ? 'video' : params.get('view');
  const [entered, setEntered] = useState(initialView === 'album' || initialView === 'video');
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Collection | null>(initialView === 'video' ? nfcCollections[0] : null);
  const [showMeta, setShowMeta] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [editing, setEditing] = useState(false);
  const [messages, setMessages] = useState<TravelMessages>(readTravelMessages);
  const [notice, setNotice] = useState('');
  const [direction, setDirection] = useState(1);
  const [turnSheet, setTurnSheet] = useState<{ item: Collection; message?: string } | null>(null);
  const turnTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(turnTimer.current), []);
  const imagePage = useRef<HTMLElement>(null);
  const pageArea = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = imagePage.current;
    if (!element) return;
    const observer = new ResizeObserver(() => pageArea.current?.style.setProperty('--ks-image-height', `${element.getBoundingClientRect().height}px`));
    observer.observe(element);
    return () => observer.disconnect();
  }, [entered, selected, page]);
  const playButton = useRef<HTMLButtonElement>(null);
  const wasPlaying = useRef(false);
  const item = nfcCollections[page];
  useEffect(() => { if (selected) wasPlaying.current = true; else if (wasPlaying.current) { playButton.current?.focus(); wasPlaying.current = false; } }, [selected]);
  useEffect(() => { if (!notice) return; const timer = window.setTimeout(()=>setNotice(''), 3000); return ()=>window.clearTimeout(timer); }, [notice]);
  useEffect(() => { if (!selected || !playing || !showMeta) return; const timer=window.setTimeout(()=>setShowMeta(false),3000); return ()=>window.clearTimeout(timer); }, [selected,playing,showMeta]);
  const turn = (step: number) => { const next=page+step; if(turnSheet || next<0 || next>=nfcCollections.length)return;setDirection(step);setNotice(''); const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches; if(!reduced) { setTurnSheet({item,message:messages[item.id]}); turnTimer.current=window.setTimeout(()=>setTurnSheet(null),760); } setPage(next); };
  const saveMessage = (value: string) => { const next={...messages}; if(value)next[item.id]=value;else delete next[item.id]; try { localStorage.setItem(nfcMessageKey,JSON.stringify(next)); } catch { return false; } setMessages(next);setNotice(value ? '已保存' : '寄语已移除');return true; };
  return <main className="mini-root"><div style={{ "--ks-paper": keepsakePalette.paper, "--ks-ink": keepsakePalette.ink, "--ks-gold": keepsakePalette.gold, "--ks-cover": keepsakePalette.cover } as CSSProperties} className={`mini-screen nfc-screen keepsake-screen${selected ? ' is-playing' : entered ? ' is-open-album' : ''}`}>
    <header className="keepsake-header"><button aria-label="返回" disabled={!entered || !!turnSheet} onClick={()=>directVideo && onExit ? onExit() : selected ? setSelected(null) : setEntered(false)}><ArrowLeftOutlined/></button><strong>{selected ? '旅程影像' : entered ? '我的珍藏' : '旅程藏册'}</strong><span className="keepsake-header-mark" aria-hidden="true"/></header>
    {!entered ? <section className="keepsake-entry"><button className="keepsake-book" aria-label="打开我的珍藏" onClick={()=>setEntered(true)}><span className="keepsake-book-border"><span className="keepsake-book-title">山河有记</span><span className="keepsake-book-subtitle">旅行影像藏册</span><img src={nfcCollections[0].poster} alt="旅程影像封面"/><span className="keepsake-book-footer">打开珍藏 <ArrowRightOutlined/></span></span></button><div className="keepsake-entry-caption"><span>把风景收藏，把心情留下。</span><small>每一次出发，都有值得珍藏的回响。</small></div></section> : selected ? <section className={`keepsake-cinema${showMeta ? ' shows-meta' : ''}`} onPointerDown={()=>setShowMeta(true)} onFocusCapture={()=>setShowMeta(true)}><div className="keepsake-cinema-title"><h1>{selected.name}</h1><p>{selected.place} / {selected.date}</p></div><video key={selected.id} src={selected.video} poster={selected.poster} autoPlay muted loop playsInline controls onPlay={()=>{setPlaying(true);setShowMeta(true);}} onPause={()=>{setPlaying(false);setShowMeta(true);}} aria-label={`${selected.name}旅程视频`}/>{messages[selected.id] && <p className="keepsake-cinema-note">{messages[selected.id]}</p>}</section> : <section className="keepsake-album"><div className="keepsake-album-intro"><span className="keepsake-intro-rule" aria-hidden="true"/><p>旅途有迹，心有所藏</p><span className="keepsake-intro-rule" aria-hidden="true"/></div>
      <div className="keepsake-open-book"><div className="keepsake-binding-title" aria-hidden="true"><span>山河有记</span><i/></div><div ref={pageArea} className="keepsake-page-area keepsake-spread-area"><div className="keepsake-spread" inert={!!turnSheet} key={item.id}>
        <article ref={imagePage} className="keepsake-ticket keepsake-front keepsake-image-page">
          <button ref={playButton} className="keepsake-cover" onClick={()=>setSelected(item)} aria-label={`播放${item.name}`}><img src={item.poster} alt={`${item.name}影像封面`}/><span className="keepsake-cover-label">一程一藏</span><span className="keepsake-play"><PlayCircleOutlined/></span><span className="keepsake-duration">00:06</span></button>
          <div className="keepsake-stub"><button className="keepsake-title-button" onClick={()=>setSelected(item)}><span>{item.place}</span><h1>{item.name}</h1><time>{item.date}</time></button></div>
        </article>
        <article className="keepsake-ticket keepsake-message-page"><div className="keepsake-postcard-top"><span className="keepsake-eyebrow">{messages[item.id] ? '我的旅行寄语' : '这一程的故事'}</span><span className="keepsake-postmark">{item.seal}<small>旅程记忆</small></span></div><div className="keepsake-letter"><span aria-hidden="true">“</span><p>{messages[item.id] || item.description}</p></div><button className="keepsake-write" onClick={()=>setEditing(true)}><EditOutlined aria-hidden="true"/> {messages[item.id] ? '编辑寄语' : '写下旅行寄语'}</button></article>
      </div><div className="keepsake-center-binding" aria-hidden="true"/>
      {turnSheet && <div className={`keepsake-turn-sheet ${direction>0?'turn-forward':'turn-previous'}`} aria-hidden="true"><div className="keepsake-turn-paper">{direction<0 ? <div className="keepsake-turn-letter"><small>{turnSheet.message ? '我的旅行寄语' : '这一程的故事'}</small><h2>{turnSheet.item.name}</h2><p>{turnSheet.message || turnSheet.item.description}</p></div> : <><img src={turnSheet.item.poster} alt=""/><div className="keepsake-turn-stub"><small>{turnSheet.item.place}</small><h2>{turnSheet.item.name}</h2><time>{turnSheet.item.date}</time><span>No. {turnSheet.item.id}</span></div></>}</div></div>}
      </div><div className="keepsake-book-foot" aria-hidden="true"><span>山河有记</span><span>— {String(page+1).padStart(2,'0')} —</span></div></div>
      <nav className="keepsake-pagination" aria-label="翻阅藏品"><button disabled={!!turnSheet || page===0} onClick={()=>turn(-1)} aria-label="上一张藏品"><ArrowLeftOutlined/></button><span aria-live="polite"><b>{String(page+1).padStart(2,'0')}</b><i>/</i>{String(nfcCollections.length).padStart(2,'0')}</span><button disabled={!!turnSheet || page===nfcCollections.length-1} onClick={()=>turn(1)} aria-label="下一张藏品"><ArrowRightOutlined/></button></nav><div className="keepsake-colophon"><span aria-hidden="true">✧</span><p>留给未来的，一段好时光。</p><small>珍藏 {nfcCollections.length} 段旅程</small></div><span role="status" className="keepsake-notice">{notice}</span>
    </section>}
    {editing && <MessageEditor item={item} initial={messages[item.id] || ''} onClose={()=>setEditing(false)} onSave={saveMessage}/>}
  </div></main>;
}
