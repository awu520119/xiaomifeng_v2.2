import { ArrowLeftOutlined, DownloadOutlined, SearchOutlined } from '@ant-design/icons';
import { App, Button, Card, DatePicker, Input, Modal, Select, Space, Table, Tag } from 'antd';
import type { TableProps } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import * as XLSX from 'xlsx';
import './settlement-reconciliation.css';

type ReconciliationResult = '无差异' | '存在差异';
type Reconciliation = {
  id: string; scenicName: string; pointName: string; merchantNo: string; accountName: string; month: string; importedAt: string;
  paymentCount: number; paymentAmount: number; paymentFee: number; paymentNet: number;
  refundCount: number; refundAmount: number; refundFee: number; refundNet: number;
  settlementAmount: number; settlementFee: number; settlementNet: number; failedCount: number; differenceCount: number; result: ReconciliationResult;
};
type Transaction = { id: string; at: string; businessOrderNo: string; huifuFlowNo: string; type: '支付' | '退款'; packageName: string; amount: number; fee: number; netAmount: number; status: '成功' | '失败'; included: boolean; matchResult: '已匹配' | '金额不一致' | '业务订单缺失' | '汇付流水缺失' };

const money = (value: number) => value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const RECONCILIATIONS: Reconciliation[] = [
  { id: 'ytz-hx-2026-10', scenicName: '鼋头渚景区', pointName: '画桥湖心', merchantNo: 'MCH_YTZ_HX_001', accountName: 'SCENIC_HQ（画桥湖心景区）', month: '2026-10', importedAt: '2026-11-03 10:18:00', paymentCount: 98, paymentAmount: 12700.00, paymentFee: 50.69, paymentNet: 12649.31, refundCount: 48, refundAmount: -6144, refundFee: -24.58, refundNet: -6119.42, settlementAmount: 6556, settlementFee: 26.11, settlementNet: 6529.89, failedCount: 8, differenceCount: 0, result: '无差异' },
  { id: 'ytz-cc-2026-10', scenicName: '鼋头渚景区', pointName: '长春桥', merchantNo: 'MCH_YTZ_CC_002', accountName: 'SCENIC_HQ（长春桥景区）', month: '2026-10', importedAt: '2026-11-03 10:18:00', paymentCount: 48, paymentAmount: 5988.00, paymentFee: 23.77, paymentNet: 5964.23, refundCount: 19, refundAmount: -2432, refundFee: -9.59, refundNet: -2422.41, settlementAmount: 3556, settlementFee: 14.18, settlementNet: 3541.82, failedCount: 6, differenceCount: 0, result: '无差异' },
  { id: 'yx-2026-10', scenicName: '云栖山径景区', pointName: '云栖山径', merchantNo: 'MCH_YX_SJ_001', accountName: 'SCENIC_YX（云栖山径景区）', month: '2026-10', importedAt: '2026-11-03 10:25:00', paymentCount: 81, paymentAmount: 10368, paymentFee: 41.31, paymentNet: 10326.69, refundCount: 9, refundAmount: -1152, refundFee: -4.59, refundNet: -1147.41, settlementAmount: 9216, settlementFee: 36.72, settlementNet: 9179.28, failedCount: 3, differenceCount: 2, result: '存在差异' },
];

const YTZ_TRANSACTIONS: Transaction[] = [
  { id: '1', at: '2026-10-01 09:22:11', businessOrderNo: '202610010922118062114', huifuFlowNo: '202610010922118062114', type: '支付', packageName: '基础版', amount: 128, fee: 0.51, netAmount: 127.49, status: '失败', included: false, matchResult: '已匹配' },
  { id: '2', at: '2026-10-01 09:23:12', businessOrderNo: '202610010923118620161', huifuFlowNo: '202610010923118620161', type: '支付', packageName: '基础版', amount: 128, fee: 0.51, netAmount: 127.49, status: '成功', included: true, matchResult: '已匹配' },
  { id: '3', at: '2026-10-01 10:39:57', businessOrderNo: '202610011035478741523', huifuFlowNo: 'refund202610011039578746742', type: '退款', packageName: '基础版', amount: -128, fee: -0.51, netAmount: -127.49, status: '成功', included: true, matchResult: '已匹配' },
  { id: '4', at: '2026-10-12 09:17:46', businessOrderNo: '202610111031068612967', huifuFlowNo: 'refund202610120917468617350', type: '退款', packageName: '基础版', amount: -128, fee: -0.51, netAmount: -127.49, status: '失败', included: false, matchResult: '已匹配' },
  { id: '5', at: '2026-10-12 09:17:54', businessOrderNo: '202610111031068612967', huifuFlowNo: 'refund202610120917548619727', type: '退款', packageName: '基础版', amount: -128, fee: -0.51, netAmount: -127.49, status: '失败', included: false, matchResult: '已匹配' },
  { id: '6', at: '2026-10-12 10:44:13', businessOrderNo: '202610111031068612967', huifuFlowNo: 'refund202610121044138615299', type: '退款', packageName: '基础版', amount: -128, fee: -0.51, netAmount: -127.49, status: '成功', included: true, matchResult: '已匹配' },
  { id: '7', at: '2026-10-27 13:42:45', businessOrderNo: '202610271342448619322', huifuFlowNo: '202610271342448619322', type: '支付', packageName: '基础版', amount: 128, fee: 0.51, netAmount: 127.49, status: '成功', included: true, matchResult: '已匹配' },
  { id: '8', at: '2026-10-31 22:54:13', businessOrderNo: '202610311259088611392', huifuFlowNo: 'refund202610312254138613849', type: '退款', packageName: '基础版', amount: -128, fee: -0.51, netAmount: -127.49, status: '成功', included: true, matchResult: '已匹配' },
];
const YX_TRANSACTIONS: Transaction[] = [
  { id: '1', at: '2026-10-06 10:24:18', businessOrderNo: '202610061024188600201', huifuFlowNo: 'HFP202610061024188600201', type: '支付', packageName: '山径轻旅拍', amount: 128, fee: 0.51, netAmount: 127.49, status: '成功', included: true, matchResult: '已匹配' },
  { id: '2', at: '2026-10-14 15:08:51', businessOrderNo: '202610141508516001102', huifuFlowNo: 'HFR202610141508516001102', type: '退款', packageName: '山径轻旅拍', amount: -128, fee: -0.51, netAmount: -127.49, status: '成功', included: true, matchResult: '已匹配' },
  { id: '3', at: '2026-10-22 11:08:02', businessOrderNo: '202610221108026008201', huifuFlowNo: 'HFP202610221108026008201', type: '支付', packageName: '山径轻旅拍', amount: 128, fee: 0.51, netAmount: 127.49, status: '成功', included: true, matchResult: '金额不一致' },
  { id: '4', at: '2026-10-25 17:38:12', businessOrderNo: '202610251738126007701', huifuFlowNo: 'HFP202610251738126007701', type: '支付', packageName: '山径轻旅拍', amount: 128, fee: 0.51, netAmount: 127.49, status: '成功', included: true, matchResult: '业务订单缺失' },
];
const transactionRows = (record: Reconciliation) => record.id === 'ytz-hx-2026-10' ? YTZ_TRANSACTIONS.slice(0, 4) : record.id === 'ytz-cc-2026-10' ? YTZ_TRANSACTIONS.slice(4) : YX_TRANSACTIONS;

function exportStatement(record: Reconciliation) {
  const rows = transactionRows(record);
  const summary = [
    ['景区月度资金对账单'],
    [`${record.scenicName} · ${record.pointName} · ${record.month}｜汇付商户号：${record.merchantNo}`],
    [],
    ['项目', '笔数', '订单金额（元）', '支付手续费（元）', '实收金额（元）'],
    ['支付成功', record.paymentCount, record.paymentAmount, record.paymentFee, record.paymentNet],
    ['退款成功', record.refundCount, record.refundAmount, record.refundFee, record.refundNet],
    ['本月对账实收', '—', record.settlementAmount, record.settlementFee, record.settlementNet],
    [],
    ['未计入结算流水', `${record.failedCount} 笔`],
  ];
  const detail = rows.map((row, index) => ({ 序号: index + 1, 拍摄点: record.pointName, 汇付商户号: record.merchantNo, 交易时间: row.at, 业务订单号: row.businessOrderNo, 汇付流水单号: row.huifuFlowNo, 交易类型: row.type, 套餐: row.packageName, '订单金额（元）': row.amount, '支付手续费（元）': row.fee, '实收金额（元）': row.netAmount, 交易状态: row.status, 计结算: row.included ? '是' : '否', 对账结果: row.matchResult }));
  const book = XLSX.utils.book_new();
  const summarySheet = XLSX.utils.aoa_to_sheet(summary);
  summarySheet['!cols'] = [{ wch: 26 }, { wch: 14 }, { wch: 18 }, { wch: 18 }, { wch: 18 }];
  const detailSheet = XLSX.utils.json_to_sheet(detail);
  detailSheet['!cols'] = [8, 21, 25, 28, 12, 18, 16, 18, 16, 12, 10, 14].map((wch) => ({ wch }));
  XLSX.utils.book_append_sheet(book, summarySheet, '对账汇总');
  XLSX.utils.book_append_sheet(book, detailSheet, '交易明细');
  XLSX.writeFile(book, `${record.scenicName}_${record.month}月资金对账单.xlsx`);
}

export default function ScenicReconciliationPage() {
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [month, setMonth] = useState<Dayjs | null>(dayjs('2026-10-01'));
  const [scenicName, setScenicName] = useState<string>();
  const [confirmedIds, setConfirmedIds] = useState<string[]>([]);
  const rows = useMemo(() => RECONCILIATIONS.filter((item) => (!month || item.month === month.format('YYYY-MM')) && (!scenicName || item.scenicName === scenicName)), [month, scenicName]);
  const confirmReconciliation = (record: Reconciliation) => {
    Modal.confirm({ className: 'settlement-confirm-modal', title: `确认${record.scenicName}${record.month.replace('-', '年')}月对账？`, content: '确认后将锁定当前月度汇总作为对账快照，后续订单变化不再更新本次结果。', okText: '确认对账', cancelText: '取消', onOk: () => { setConfirmedIds((current) => current.includes(record.id) ? current : [...current, record.id]); message.success('已确认本月对账'); } });
  };
  const columns: TableProps<Reconciliation>['columns'] = [
    { title: '景区', dataIndex: 'scenicName', width: 160, render: (value) => <span className="cell-title">{value}</span> },
    { title: '拍摄点', dataIndex: 'pointName', width: 140 },
    { title: '汇付商户号', dataIndex: 'merchantNo', width: 180 },
    { title: '对账月份', dataIndex: 'month', width: 112 },
    { title: '支付成功实收', dataIndex: 'paymentNet', width: 132, align: 'right', render: (value) => <span className="money-text">￥{money(value)}</span> },
    { title: '退款成功实收', dataIndex: 'refundNet', width: 132, align: 'right', render: (value) => <span className="money-text">￥{money(value)}</span> },
    { title: '对账实收', dataIndex: 'settlementNet', width: 132, align: 'right', render: (value) => <span className="money-text strong">￥{money(value)}</span> },
    { title: '差异笔数', dataIndex: 'differenceCount', width: 104, align: 'center', render: (value) => value ? <Tag color="error">{value} 笔</Tag> : <Tag color="success">0 笔</Tag> },
    { title: '结果', dataIndex: 'result', width: 110, render: (value: ReconciliationResult) => <Tag color={value === '无差异' ? 'success' : 'error'}>{value}</Tag> },
    { title: '状态', key: 'status', width: 92, render: (_value, row) => <Tag color={confirmedIds.includes(row.id) ? 'success' : 'processing'}>{confirmedIds.includes(row.id) ? '已确认' : '对账中'}</Tag> },
    { title: '操作', key: 'action', width: 190, fixed: 'right', render: (_value, row) => <Space size={2}><Button type="link" size="small" onClick={() => navigate(`/settlement/reconciliation/${row.id}`)}>查看</Button><Button type="link" size="small" icon={<DownloadOutlined />} onClick={() => exportStatement(row)}>导出</Button>{!confirmedIds.includes(row.id) ? <Button type="link" size="small" onClick={() => confirmReconciliation(row)}>确认</Button> : null}</Space> },
  ];
  return <div className="admin-page ops-page scenic-reconciliation-page"><Card className="ops-filter-card"><div className="ops-filter-toolbar"><div className="ops-filter-grid"><DatePicker picker="month" value={month} onChange={setMonth} placeholder="对账月份" style={{ width: 150 }} /><Select allowClear value={scenicName} onChange={setScenicName} placeholder="景区" style={{ width: 190 }} options={Array.from(new Set(RECONCILIATIONS.map((value) => value.scenicName))).map((value) => ({ value, label: value }))} /><Button type="link" onClick={() => { setMonth(null); setScenicName(undefined); }}>重置</Button></div></div></Card><Card className="ops-table-card reconciliation-list-card"><Table className="reconciliation-table" rowKey="id" size="small" scroll={{ x: 1380 }} columns={columns} dataSource={rows} pagination={{ pageSize: 10, showSizeChanger: false, showTotal: (total) => `共 ${total} 份对账单` }} /></Card></div>;
}

export function ScenicReconciliationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { message } = App.useApp();
  const record = RECONCILIATIONS.find((item) => item.id === id);
  const [scope, setScope] = useState<'all' | 'included' | 'failed' | 'difference'>('all');
  const [keyword, setKeyword] = useState('');
  if (!record) return <div className="admin-page"><section className="white-card detail-empty">未找到对账单，<a onClick={() => navigate('/settlement/reconciliation')}>返回景区月度对账</a></section></div>;
  const detailRows = transactionRows(record);
  const dataSource = detailRows.filter((row) => (scope === 'included' ? row.included : scope === 'failed' ? !row.included : scope === 'difference' ? row.matchResult !== '已匹配' : true) && (!keyword || `${row.businessOrderNo}${row.huifuFlowNo}`.includes(keyword.trim())));
  const columns: TableProps<Transaction>['columns'] = [
    { title: '交易时间', dataIndex: 'at', width: 162 }, { title: '业务订单号', dataIndex: 'businessOrderNo', width: 188, render: (value) => <a onClick={() => message.info(`业务订单 ${value}：请前往订单管理查看详情`)}>{value}</a> }, { title: '汇付流水单号', dataIndex: 'huifuFlowNo', width: 210 }, { title: '交易类型', dataIndex: 'type', width: 88, render: (value) => <Tag color={value === '支付' ? 'processing' : 'warning'}>{value}</Tag> }, { title: '套餐', dataIndex: 'packageName', width: 132 }, { title: '订单金额', dataIndex: 'amount', width: 112, align: 'right', render: (value) => <span className="money-text">￥{money(value)}</span> }, { title: '支付手续费', dataIndex: 'fee', width: 112, align: 'right', render: (value) => <span className="money-text">￥{money(value)}</span> }, { title: '实收金额', dataIndex: 'netAmount', width: 112, align: 'right', render: (value) => <span className="money-text strong">￥{money(value)}</span> }, { title: '交易状态', dataIndex: 'status', width: 96, render: (value) => <Tag color={value === '成功' ? 'success' : 'default'}>{value}</Tag> }, { title: '计结算', dataIndex: 'included', width: 88, align: 'center', render: (value) => <Tag color={value ? 'success' : 'default'}>{value ? '是' : '否'}</Tag> }, { title: '对账结果', dataIndex: 'matchResult', width: 118, render: (value) => <Tag color={value === '已匹配' ? 'success' : 'error'}>{value}</Tag> },
  ];
  const summaryRows = [{ key: 'payment', label: '支付成功', count: record.paymentCount, amount: record.paymentAmount, fee: record.paymentFee, net: record.paymentNet }, { key: 'refund', label: '退款成功', count: record.refundCount, amount: record.refundAmount, fee: record.refundFee, net: record.refundNet }, { key: 'total', label: '本月对账实收', count: '—', amount: record.settlementAmount, fee: record.settlementFee, net: record.settlementNet }];
  return <div className="admin-page scenic-reconciliation-detail"><section className="white-card reconciliation-detail-top"><div className="detail-breadcrumb"><Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate('/settlement/reconciliation')}>返回</Button><span className="detail-sep">/</span><span className="detail-page-title">景区月度对账单</span></div><div className="reconciliation-detail-heading"><div><h2>{record.scenicName} · {record.month.replace('-', '年')}月</h2><p>{record.pointName}　汇付商户号：{record.merchantNo}　最近更新：{record.importedAt}</p></div><Space><Tag color={record.result === '无差异' ? 'success' : 'error'}>{record.result}</Tag><Button icon={<DownloadOutlined />} onClick={() => exportStatement(record)}>导出对账单</Button></Space></div><Table className="reconciliation-summary-table" rowKey="key" size="small" pagination={false} columns={[{ title: '项目', dataIndex: 'label' }, { title: '笔数', dataIndex: 'count', align: 'right' }, { title: '订单金额（元）', dataIndex: 'amount', align: 'right', render: (value) => money(value) }, { title: '支付手续费（元）', dataIndex: 'fee', align: 'right', render: (value) => money(value) }, { title: '实收金额（元）', dataIndex: 'net', align: 'right', render: (value) => <span className="reconciliation-net">{money(value)}</span> }]} dataSource={summaryRows} /><div className="reconciliation-note"><span>未计入结算流水：{record.failedCount} 笔（支付或退款失败）</span><span>差异流水：{record.differenceCount} 笔</span></div></section><section className="white-card reconciliation-detail-table"><div className="reconciliation-detail-table-head"><div><h3>交易明细</h3></div><Space wrap><Select value={scope} onChange={setScope} style={{ width: 134 }} options={[{ value: 'all', label: '全部流水' }, { value: 'included', label: '计入结算' }, { value: 'failed', label: '未计入结算' }, { value: 'difference', label: '仅看差异' }]} /><Input allowClear value={keyword} onChange={(event) => setKeyword(event.target.value)} prefix={<SearchOutlined />} placeholder="订单号 / 流水号" style={{ width: 210 }} /></Space></div><Table className="reconciliation-detail-table-inner" rowKey="id" size="small" scroll={{ x: 1860 }} columns={columns} dataSource={dataSource} locale={{ emptyText: '暂无符合条件的交易流水' }} pagination={{ pageSize: 10, showSizeChanger: false, showTotal: (total) => `共 ${total} 条` }} /></section></div>;
}
