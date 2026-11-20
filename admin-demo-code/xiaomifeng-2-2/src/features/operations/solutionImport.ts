import { read, utils } from 'xlsx';

export function validateSolutionNames(rows: string[][], existingNames: string[]): void {
  const names = new Set(existingNames.map(name => name.trim()));
  rows.forEach((row, index) => {
    const name = (row[0] || '').trim();
    if (Array.from(name).length > 20) throw new Error(`第 ${index + 2} 行方案名称不能超过 20 个字符`);
    if (names.has(name)) throw new Error(`第 ${index + 2} 行方案名称「${name}」已存在或重复`);
    names.add(name);
  });
}

export function parseSolutionCsv(input: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = '', quoted = false;
  const data = input.replace(/^\ufeff/, '');
  for (let i = 0; i < data.length; i++) {
    const c = data[i];
    if (c === '"') {
      if (quoted && data[i + 1] === '"') { cell += '"'; i++; }
      else quoted = !quoted;
    } else if (c === ',' && !quoted) { row.push(cell); cell = ''; }
    else if ((c === '\n' || c === '\r') && !quoted) {
      if (c === '\r' && data[i + 1] === '\n') i++;
      row.push(cell);
      if (row.some(value => value.trim())) rows.push(row);
      row = []; cell = '';
    } else cell += c;
  }
  row.push(cell);
  if (row.some(value => value.trim())) rows.push(row);
  if (quoted) throw new Error('CSV 引号未闭合');
  return rows;
}

export async function readSolutionTable(file: File): Promise<string[][]> {
  const extension = file.name.split('.').pop()?.toLowerCase();
  if (extension === 'csv') return parseSolutionCsv(await file.text());
  if (extension !== 'xls' && extension !== 'xlsx') throw new Error('请选择 CSV、XLS 或 XLSX 文件');
  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const zip = bytes[0] === 0x50 && bytes[1] === 0x4b;
    const compound = bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11 && bytes[3] === 0xe0;
    const biff = bytes[0] === 0x09 && [0x00, 0x02, 0x04, 0x08].includes(bytes[1]);
    if ((extension === 'xlsx' && !zip) || (extension === 'xls' && !compound && !biff)) throw new Error('文件格式与扩展名不一致');
    const workbook = read(bytes, { type: 'array' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    if (!sheet) throw new Error('工作表为空');
    return utils.sheet_to_json<string[]>(sheet, { header: 1, raw: false, defval: '', blankrows: false })
      .map(row => row.map(value => String(value)))
      .filter(row => row.some(value => value.trim()));
  } catch (error) {
    if (error instanceof Error && ['文件格式与扩展名不一致', '工作表为空'].includes(error.message)) throw error;
    throw new Error('表格读取失败，请检查文件是否损坏或加密');
  }
}
