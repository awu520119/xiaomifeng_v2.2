import { App, Button, Descriptions, Modal, Space, Tabs, Tag, Timeline } from 'antd';
import { DownOutlined, UpOutlined } from '@ant-design/icons';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { FUNDING_RETRY_SETTLE_MS, moneyText, splitModeText, tagColor } from '../mock/constants';
import type { Order } from '../mock/types';
import { createFlightTasks, FlightTaskDetailDrawer, FlightTaskIdLink } from './FlightTaskDetail';
import type { FlightTask } from './FlightTaskDetail';
import mediaImage from '../../../assets/lotus-pond.jpg?inline';
import sampleVideo from '../../../assets/nfc-demo.mp4';

const { useApp } = App;

export function OrderCouponInformation({ order }: { order: Order }) {
  if (!order.couponName) return <>未使用优惠券</>;
  const couponKind = order.couponKind === '体验权益券' ? '体验券' : order.couponKind || '优惠券';
  return <>{order.couponName}（{couponKind}{order.couponKind === '体验权益券' && order.couponSerialNo ? `，编号 ${order.couponSerialNo}` : ''}），优惠 ¥{moneyText(order.couponDiscountAmount || 0)}</>;
}

type MediaTab = 'movie' | 'photos' | 'vertical' | 'raw';

const MEDIA_TABS: Array<{ key: MediaTab; label: string; count: number }> = [
  { key: 'movie', label: '旅拍快剪', count: 1 }, { key: 'photos', label: '照片', count: 8 },
  { key: 'vertical', label: '竖屏视频', count: 1 }, { key: 'raw', label: '原视频', count: 4 },
];

export function OrderDetailSection({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) {
  return <section className={`order-detail-section ${className}`}><h3><span />{title}</h3>{children}</section>;
}

/** 订单详情正文：抽屉（订单管理）与两个独立演示页共用同一份实现，保证两边不会各改各的 */
export function OrderDetailSections({ order: sourceOrder, onOpenFlightTask }: { order: Order; onOpenFlightTask?: (task: FlightTask) => void }) {
  const order: Order = { ...sourceOrder, ticketPoints: sourceOrder.ticketPoints?.map(point => ({ ...point, mediaAvailable: point.mediaAvailable || point.status === '已完成' })), ticketCombinedMediaAvailable: sourceOrder.ticketCombinedMediaAvailable || Boolean(sourceOrder.ticketPoints?.length && sourceOrder.ticketPoints.every(point => point.status === '已完成')) };
  const submitFundingRetry = (_orderId: string, _kind: 'split' | 'reversal') => undefined;
  const { message } = useApp();
  const [mediaTab, setMediaTab] = useState<MediaTab>('movie');
  const [ticketMediaScope, setTicketMediaScope] = useState('none');
  const [mediaVersion, setMediaVersion] = useState<'original' | 'clean'>('original');
  const [flightTaskOpen, setFlightTaskOpen] = useState(false);

  const shootInfo = order.shootInfo || {};
  const flightTasks = createFlightTasks(order);
  const [selectedFlightTask, setSelectedFlightTask] = useState<FlightTask>(flightTasks[0]);
  const [flightTasksExpanded, setFlightTasksExpanded] = useState(false);
  const packageVersions = (order.ticketPoints || []).map((point, index) => ({ point, index }));
  const actualScope = ticketMediaScope === 'none' ? (packageVersions.length ? `package:${(packageVersions.find(item => item.point.mediaAvailable) || packageVersions[0]).index}` : 'none') : ticketMediaScope;
  const selectedPoint = actualScope.startsWith('package:') ? order.ticketPoints?.[Number(actualScope.slice(8))] : undefined;
  const ticketMediaCounts: Order['ticketMediaCounts'] = selectedPoint?.mediaAvailable ? { smartHorizontal: 1, smartVertical: 1, photos: selectedPoint.photoCount ?? 8, rawVideos: selectedPoint.rawCount ?? 2 } : actualScope === 'combined' && order.ticketCombinedMediaAvailable ? { smartHorizontal: 1, smartVertical: 1 } : undefined;
  const ticketSmartHorizontalCount = ticketMediaCounts?.smartHorizontal || 0;
  const ticketSmartVerticalCount = ticketMediaCounts?.smartVertical || 0;
  const mediaTabs = order.ticketPoints ? [
    { key: 'movie' as const, label: '智能精剪横屏', count: ticketSmartHorizontalCount },
    { key: 'vertical' as const, label: '智能精剪竖屏', count: ticketSmartVerticalCount },
    { key: 'photos' as const, label: '高光照片', count: ticketMediaCounts?.photos || 0 },
    { key: 'raw' as const, label: '原视频', count: ticketMediaCounts?.rawVideos || 0 },
  ].filter(tab => tab.count > 0) : MEDIA_TABS;
  const activeMediaTab = mediaTabs.some((tab) => tab.key === mediaTab) ? mediaTab : mediaTabs[0]?.key;
  const completedPointCount = order.ticketPoints?.filter((point) => point.status === '已完成').length || 0;
  const ticketTotal = (delivery: string[], field: 'photoCount' | 'rawCount' | 'rawDurationSeconds') => {
    if (order.ticketPoints?.some(point => !point.delivery)) return '—';
    const points = (order.ticketPoints || []).filter(point => point.delivery?.some(item => delivery.includes(item)));
    return points.length && points.every(point => point[field] !== undefined) ? points.reduce((sum, point) => sum + point[field]!, 0) : '—';
  };
  const flowLogs = order.flowLogs || [{ time: order.createdAt, title: '订单生成' }, { time: order.completedAt || order.createdAt, title: order.completedAt ? '拍摄流程结束' : '等待履约' }];
  const mediaUrl = (_seed: string, _clean = false) => mediaImage;
  const fundingStatus = () => order.fundingMode !== 'order_split' ? '-' : order.splitStatus === '回退失败' ? '已分账' : order.splitStatus || '待分账';
  const reversalStatus = order.reversalStatus || (order.splitStatus === '回退失败' ? '回退失败' : '');
  const splitTransactions = order.splitTransactions || [];
  const hasMultipleSplitTransactions = splitTransactions.length > 1;
  const failedSplitTransactions = splitTransactions.filter((transaction) => transaction.status === '分账失败');
  const splitTransactionNos = splitTransactions.map((transaction) => transaction.splitNo).filter(Boolean).join('，') || order.splitNo || '-';
  const splitFailureDetails = failedSplitTransactions.map((transaction) => `${transaction.splitNo || '未返回分账流水号'}：${transaction.failureReason || '未返回失败原因'}`).join('，') || `${order.splitNo || '未返回分账流水号'}：${order.fundingFailReason || '未返回失败原因'}`;
  const splitFailure = order.splitStatus === '分账失败';
  const reversalFailure = order.reversalStatus === '回退失败' || order.splitStatus === '回退失败';
  const openFlightTask = (task: FlightTask) => {
    setSelectedFlightTask(task);
    if (onOpenFlightTask) onOpenFlightTask(task);
    else setFlightTaskOpen(true);
  };

  const retryFunding = () => {
    if (!splitFailure && !reversalFailure) return;
    const isReversal = reversalFailure;
    Modal.confirm({
      title: isReversal ? '确认重试回退？' : (hasMultipleSplitTransactions ? '确认重试失败分账？' : '确认重试分账？'),
      content: isReversal ? '重试后将重新发起该笔回退。' : (hasMultipleSplitTransactions ? '重试后将重新发起失败分账。' : '重试后将重新发起该笔分账。'),
      okText: '确认重试', cancelText: '取消',
      onOk: () => {
        submitFundingRetry(order.id, isReversal ? 'reversal' : 'split');
        const { orderNo } = order;
        if (isReversal) {
          message.success(`订单 ${orderNo} 回退成功，退款已完成`);
          return;
        }
        message.success(`订单 ${orderNo} 已提交重试分账`);
        window.setTimeout(() => message.success(`订单 ${orderNo} 分账成功`), FUNDING_RETRY_SETTLE_MS);
      },
    });
  };

  return (
    <div className="order-detail-content">
      <OrderDetailSection title="媒体交付">
        {order.ticketPoints && <div className="ticket-media-version-switch"><span>成片版本</span>
          {packageVersions.map(({ point, index }) => <Button key={index} size="small" type={actualScope === `package:${index}` ? 'primary' : 'default'} onClick={() => { setTicketMediaScope(`package:${index}`); setMediaTab('movie'); }}>{point.themeName || point.name}</Button>)}
          <Button size="small" type={actualScope === 'combined' ? 'primary' : 'default'} onClick={() => { setTicketMediaScope('combined'); setMediaTab('movie'); }}>套票总成片</Button>

        </div>}
        {order.ticketPoints && selectedPoint && !selectedPoint.mediaAvailable && <p className="ticket-media-empty">{selectedPoint.status === '已退款' ? '该套餐已退款' : selectedPoint.status === '已完成' ? '该套餐暂无可查看的交付记录' : '该套餐尚未完成拍摄'}</p>}
        {order.ticketPoints && actualScope === 'combined' && !order.ticketCombinedMediaAvailable && <p className="ticket-media-empty">暂无可查看的套票总成片</p>}
        {(!order.ticketPoints || actualScope !== 'none') && <><div className="media-delivery-head"><Tabs activeKey={activeMediaTab} onChange={(key) => { setMediaTab(key as MediaTab); setMediaVersion('original'); }} items={mediaTabs.map((tab) => ({ key: tab.key, label: `${tab.label}(${tab.count})` }))} />{!order.ticketPoints ? <Space className="media-version-switch"><Button type={mediaVersion === 'original' ? 'primary' : 'default'} size="small" onClick={() => setMediaVersion('original')}>原片</Button><Button type={mediaVersion === 'clean' ? 'primary' : 'default'} size="small" onClick={() => setMediaVersion('clean')}>AI 消除后</Button></Space> : null}</div>
        {activeMediaTab === 'movie' ? order.ticketPoints ? <video className="ticket-media-video" key={actualScope} src={sampleVideo} poster={mediaImage} controls playsInline aria-label={selectedPoint?.themeName || (actualScope === 'combined' ? '套票总成片' : '成片')} /> : <div className="media-video-card"><img src={mediaUrl(`order-${order.id}-movie`, mediaVersion === 'clean')} alt="旅拍快剪" /><div className="media-video-mask"><span className="media-play">▶</span><span>{order.theme}，旅拍快剪</span></div></div> : null}
        {activeMediaTab === 'photos' ? <div className="media-photo-grid">{Array.from({ length: order.ticketPoints ? (ticketMediaCounts?.photos || 8) : 8 }, (_, index) => <div className="media-photo-card" key={index}><img src={mediaUrl(`order-${order.id}-photo-${index + 1}`, mediaVersion === 'clean')} alt={`照片 ${index + 1}`} /><span>IMG_{String(index + 1).padStart(3, '0')}.jpg</span></div>)}</div> : null}
        {activeMediaTab === 'vertical' ? order.ticketPoints ? <video className="ticket-media-video" key={`${actualScope}-vertical`} src={sampleVideo} poster={mediaImage} controls playsInline aria-label="智能精剪竖屏" /> : <div className="media-vertical-card"><img src={mediaUrl(`order-${order.id}-vertical`, mediaVersion === 'clean')} alt="竖屏视频" /><span className="media-play">▶</span></div> : null}
        {activeMediaTab === 'raw' ? <div className="media-photo-grid">{Array.from({ length: order.ticketPoints ? (ticketMediaCounts?.rawVideos || 3) : 4 }, (_, index) => index + 1).map((index) => <div className="media-video-card media-raw-card" key={index}>{order.ticketPoints ? <video className="ticket-media-video" src={sampleVideo} poster={mediaImage} controls playsInline aria-label={`原视频 ${index}`} /> : <><img src={mediaUrl(`order-${order.id}-raw-${index}`, mediaVersion === 'clean')} alt={`原视频 ${index}`} /><span className="media-duration">00:{['21', '18', '24', '16'][index % 4]}</span></>}</div>)}</div> : null}
        </>}
      </OrderDetailSection>
      <OrderDetailSection title="订单信息" className="order-info-section"><div className="order-status-stamp" style={{ borderColor: tagColor(order.status), color: tagColor(order.status) }}>{order.status}</div><Descriptions column={2} size="small"><Descriptions.Item label="订单号">{order.orderNo}</Descriptions.Item><Descriptions.Item label="支付金额"><span className="order-detail-highlight">￥{moneyText(order.paidAmount || order.amount)}</span></Descriptions.Item><Descriptions.Item label="支付方式">{['待付款', '已取消'].includes(order.status) ? '-' : order.paymentWay || '汇付支付'}</Descriptions.Item><Descriptions.Item label="订单时间">{order.createdAt}</Descriptions.Item><Descriptions.Item label="手机号">{order.phone}</Descriptions.Item><Descriptions.Item label="订单用户">{order.user}</Descriptions.Item><Descriptions.Item label="订单类型">{order.orderType}</Descriptions.Item><Descriptions.Item label="优惠信息"><OrderCouponInformation order={order} /></Descriptions.Item></Descriptions></OrderDetailSection>
      <OrderDetailSection title="收款信息"><Descriptions column={2} size="small">
        <Descriptions.Item label="收款主体">{order.payer || (order.collectionMode === 'merchant' ? '景区商家' : '自营方')}</Descriptions.Item>
        <Descriptions.Item label="景区分账方式">{order.receiverSummary || splitModeText(order.splitMode)}</Descriptions.Item>
        <Descriptions.Item label="支付流水号">{order.transactionId || '-'}</Descriptions.Item>
        <Descriptions.Item label="分账流水号">{splitTransactionNos}</Descriptions.Item>
        <Descriptions.Item label="收款商户">{order.payerMchid ? `${order.payerMchid}（${order.payer || '自营收款'}）` : '-'}</Descriptions.Item>
        <Descriptions.Item label="退款单号">{order.refundAmount ? `REFUND${order.id.slice(-10)}` : '-'}</Descriptions.Item>
        <Descriptions.Item label="分账状态"><div className="order-funding-status-cell">
          {fundingStatus() === '-' ? <span className="muted-text">-</span> : <Tag color={tagColor(fundingStatus())}>{fundingStatus()}</Tag>}
          {splitFailure ? <>
            <span className="order-funding-failure">原因：{splitFailureDetails}</span>
            <Button type="link" size="small" onClick={retryFunding}>{hasMultipleSplitTransactions ? '重试失败分账' : '重试分账'}</Button>
          </> : null}
        </div></Descriptions.Item>
        <Descriptions.Item label="回退状态"><div className="order-funding-status-cell">
          {reversalStatus ? <Tag color={tagColor(reversalStatus)}>{reversalStatus}</Tag> : <span className="muted-text">-</span>}
          {reversalFailure ? <><span className="order-funding-failure">原因：{order.fundingFailReason || '未返回失败原因'}</span><Button type="link" size="small" onClick={retryFunding}>重试回退</Button></> : null}
        </div></Descriptions.Item>
      </Descriptions></OrderDetailSection>
      {order.ticketPoints ? <>
        <OrderDetailSection title="主题信息"><Descriptions column={2} size="small"><Descriptions.Item label="主题名称">{shootInfo.themeName || order.theme}</Descriptions.Item><Descriptions.Item label="拍摄人数">{shootInfo.peopleCount || '—'}</Descriptions.Item><Descriptions.Item label="总成片模板">{order.ticketTemplate || '—'}</Descriptions.Item>{shootInfo.themeIntro && <Descriptions.Item label="主题介绍" span={2}>{shootInfo.themeIntro}</Descriptions.Item>}<Descriptions.Item label="拍摄进度">已完成 {completedPointCount}/{order.ticketPoints.length} 个套餐</Descriptions.Item><Descriptions.Item label="配置照片总数">{ticketTotal(['精选照片','精选照片集','高光照片'], 'photoCount')} 张</Descriptions.Item><Descriptions.Item label="配置原片总数 / 总时长">{ticketTotal(['原片素材'], 'rawCount')} 段，{ticketTotal(['原片素材'], 'rawDurationSeconds')} 秒</Descriptions.Item></Descriptions><h4 className="ticket-order-subheading">套票主题明细</h4><div className="ticket-order-route">{order.ticketPoints.map((point, index) => {
          const taskIds = (point.taskIds?.length ? point.taskIds : [point.taskId]).filter((id): id is string => Boolean(id && id !== '—'));
          const tasks = taskIds.map((id) => ({ ...createFlightTasks(order)[0], id, point: point.name, taskTime: point.completedAt || order.createdAt }));
          return <div className="ticket-order-point" key={`${point.name}-${index}`}>
            <div className="ticket-order-point-head"><strong>{index + 1}. {point.themeName || '—'}</strong><Tag color={point.status === '已完成' ? 'success' : point.status === '拍摄中' ? 'processing' : 'default'}>{point.status}</Tag></div>
            <Descriptions size="small" column={2}>
              <Descriptions.Item label="拍摄点">{point.name}</Descriptions.Item>
              <Descriptions.Item label="航线">{point.route || '—'}</Descriptions.Item>
              <Descriptions.Item label="剪辑模板">{point.clipTemplate || '—'}</Descriptions.Item>
              <Descriptions.Item label="拍摄完成时间">{point.completedAt || '—'}</Descriptions.Item>
              <Descriptions.Item label="起飞任务 ID" span={2}>{tasks.length ? <div className="order-flight-task-list">{tasks.map((task) => <div className="order-flight-task-row" key={task.id}><FlightTaskIdLink task={task} onClick={() => openFlightTask(task)} /></div>)}</div> : '—'}</Descriptions.Item>
            </Descriptions>
          </div>;
        })}</div></OrderDetailSection>

      </> : <OrderDetailSection title="主题信息"><Descriptions column={2} size="small"><Descriptions.Item label="主题名称">{shootInfo.themeName || order.theme}</Descriptions.Item><Descriptions.Item label="所属景区">{shootInfo.scenicName || order.scenicName}</Descriptions.Item><Descriptions.Item label="拍摄点">{shootInfo.shootPoint || order.point}</Descriptions.Item><Descriptions.Item label="航线">{shootInfo.route || '定点环绕航线'}</Descriptions.Item><Descriptions.Item label="剪辑模板">{shootInfo.clipTemplate || '电影感快剪模板'}</Descriptions.Item><Descriptions.Item label="运镜说明">{shootInfo.motionDesc || '按主题预设运镜自动执行'}</Descriptions.Item><Descriptions.Item label="拍摄人数">{shootInfo.peopleCount || '不限人数'}</Descriptions.Item><Descriptions.Item label="起飞任务 ID"><div className="order-flight-task-list">{flightTasks.slice(0, flightTasks.length > 1 && !flightTasksExpanded ? 1 : undefined).map((task) => <div className="order-flight-task-row" key={task.id}><FlightTaskIdLink task={task} onClick={() => openFlightTask(task)} /></div>)}{flightTasks.length > 1 ? <Button className="order-flight-task-toggle" type="link" size="small" onClick={() => setFlightTasksExpanded((expanded) => !expanded)}>{flightTasksExpanded ? '收起' : `展开其余 ${flightTasks.length - 1} 条`} {flightTasksExpanded ? <UpOutlined /> : <DownOutlined />}</Button> : null}</div></Descriptions.Item></Descriptions></OrderDetailSection>}
      <OrderDetailSection title="流程日志"><Timeline items={flowLogs.map((log) => ({ label: log.time, children: log.title }))} /></OrderDetailSection>
      {!onOpenFlightTask ? <FlightTaskDetailDrawer task={selectedFlightTask} open={flightTaskOpen} onClose={() => setFlightTaskOpen(false)} /> : null}
    </div>
  );
}
