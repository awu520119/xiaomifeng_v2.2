import dayjs from 'dayjs';
import type { OpsPerson, OpsSchedule } from './types';

export function isPastScheduleDate(date: string, today = dayjs().format('YYYY-MM-DD')): boolean {
  return date < today;
}

export function belongsToPerson(row: OpsSchedule, person: OpsPerson): boolean {
  return row.personId ? row.personId === person.id : row.person === person.name;
}

export function hasSamePersonShift(rows: OpsSchedule[], date: string, person: OpsPerson, shiftName: string): boolean {
  return rows.some(row => row.date === date && row.shift === shiftName && belongsToPerson(row, person));
}

export function scheduleTimesOverlap(a: { date: string; start: string; end: string }, b: { date: string; start: string; end: string }): boolean {
  const interval = (item: typeof a) => {
    const from = dayjs(`${item.date}T${item.start}`);
    let to = dayjs(`${item.date}T${item.end}`);
    if (!to.isAfter(from)) to = to.add(1, 'day');
    return { from, to };
  };
  const first = interval(a), second = interval(b);
  return first.from.isBefore(second.to) && second.from.isBefore(first.to);
}
