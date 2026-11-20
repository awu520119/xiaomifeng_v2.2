// 本地演示数据：与设备 ID 关联，不覆盖已保存的设备信息。
export const workbenchDevices: Record<string, { sn: string; flightMinutes: number; idleMinutes: number; flights: number; hasImage: boolean }> = {
  'AP-001': { sn: '7CDM1A001042', flightMinutes: 420, idleMinutes: 1020, flights: 28, hasImage: true },
  'AP-002': { sn: '7CDM1A001057', flightMinutes: 360, idleMinutes: 1080, flights: 23, hasImage: true },
  'AP-003': { sn: '7CDM1A001063', flightMinutes: 180, idleMinutes: 1260, flights: 12, hasImage: false },
  'AP-004': { sn: '7CDM1A001078', flightMinutes: 270, idleMinutes: 1170, flights: 18, hasImage: true },
  'DR-105': { sn: '1581F6QMC240105', flightMinutes: 240, idleMinutes: 1200, flights: 16, hasImage: true },
  'DR-101': { sn: '1581F6QMC240101', flightMinutes: 420, idleMinutes: 1020, flights: 28, hasImage: true },
  'DR-102': { sn: '1581F6QMC240102', flightMinutes: 360, idleMinutes: 1080, flights: 23, hasImage: true },
  'DR-103': { sn: '1581F6QMC240103', flightMinutes: 180, idleMinutes: 1260, flights: 12, hasImage: false },
  'DR-104': { sn: '1581F6QMC240104', flightMinutes: 270, idleMinutes: 1170, flights: 18, hasImage: true },
};

// 运维工作台的本地运行状态样例；离线状态由设备连接状态决定。
export const workbenchFlightStates: Record<string, '空闲' | '作业中' | '调试中'> = {
  'AP-001': '空闲', 'AP-002': '作业中', 'AP-004': '调试中',
  'DR-105': '作业中', 'DR-101': '空闲', 'DR-102': '作业中', 'DR-104': '空闲',
};
