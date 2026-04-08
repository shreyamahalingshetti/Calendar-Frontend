'use client';

import { useMemo } from 'react';
import styles from './CalendarGrid.module.css';
import type { DateRange, SelectionState } from './WallCalendar';

interface Props {
  viewDate: Date;
  today: Date;
  range: DateRange;
  selectionState: SelectionState;
  onDayClick: (d: Date) => void;
}

const HEADERS = ['MON','TUE','WED','THU','FRI','SAT','SUN'];

// Simple public holidays (month 1-indexed)
const HOLIDAYS: Record<string, string> = {
  '1-1': "New Year's Day",
  '2-14': "Valentine's Day",
  '3-17': "St. Patrick's Day",
  '4-1': "April Fools' Day",
  '5-1': "Labour Day",
  '7-4': "Independence Day",
  '10-31': "Halloween",
  '11-11': "Veterans Day",
  '12-25': "Christmas Day",
  '12-31': "New Year's Eve",
};

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear()
    && a.getMonth() === b.getMonth()
    && a.getDate() === b.getDate();
}

function inBetween(d: Date, s: Date | null, e: Date | null) {
  if (!s || !e) return false;
  return d > s && d < e;
}

export default function CalendarGrid({ viewDate, today, range, selectionState, onDayClick }: Props) {
  const yr  = viewDate.getFullYear();
  const mo  = viewDate.getMonth();

  const cells = useMemo(() => {
    const firstDay = new Date(yr, mo, 1);
    // Monday-first offset: Mon=0 … Sun=6
    let offset = firstDay.getDay() - 1;
    if (offset < 0) offset = 6;

    const daysInMonth  = new Date(yr, mo + 1, 0).getDate();
    const prevMonthEnd = new Date(yr, mo, 0).getDate();

    const result: { d: Date; cur: boolean }[] = [];

    // Prev-month padding
    for (let i = offset - 1; i >= 0; i--) {
      result.push({ d: new Date(yr, mo - 1, prevMonthEnd - i), cur: false });
    }
    // Current month
    for (let n = 1; n <= daysInMonth; n++) {
      result.push({ d: new Date(yr, mo, n), cur: true });
    }
    // Next-month padding — complete last row
    const tail = 7 - (result.length % 7);
    if (tail < 7) {
      for (let n = 1; n <= tail; n++) {
        result.push({ d: new Date(yr, mo + 1, n), cur: false });
      }
    }
    return result;
  }, [yr, mo]);

  return (
    <div className={styles.wrap}>
      {/* Day-of-week headers */}
      <div className={styles.headers}>
        {HEADERS.map(h => (
          <div key={h} className={`${styles.hdr} ${h==='SAT'||h==='SUN' ? styles.hdrWeekend : ''}`}>
            {h}
          </div>
        ))}
      </div>

      {/* Day grid */}
      <div className={styles.grid}>
        {cells.map(({ d, cur }, idx) => {
          const isToday   = sameDay(d, today);
          const isStart   = range.start ? sameDay(d, range.start) : false;
          const isEnd     = range.end   ? sameDay(d, range.end)   : false;
          const between   = inBetween(d, range.start, range.end);
          const holiday   = cur ? HOLIDAYS[`${d.getMonth()+1}-${d.getDate()}`] : null;
          const isWeekend = d.getDay() === 0 || d.getDay() === 6;

          const cls = [
            styles.cell,
            !cur                   && styles.cellOther,
            isToday                && styles.cellToday,
            isStart                && styles.cellStart,
            isEnd                  && styles.cellEnd,
            (isStart && isEnd)     && styles.cellSingle,
            between                && styles.cellBetween,
            isWeekend && cur       && styles.cellWeekend,
            holiday                && styles.cellHoliday,
          ].filter(Boolean).join(' ');

          return (
            <button
              key={idx}
              id={`day-${yr}-${mo+1}-${d.getDate()}`}
              className={cls}
              onClick={() => onDayClick(d)}
              title={holiday || undefined}
              aria-label={`${d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}${holiday ? ` (${holiday})` : ''}`}
              aria-pressed={isStart || isEnd}
            >
              <span className={styles.num}>{d.getDate()}</span>
              {holiday && <span className={styles.hDot} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
