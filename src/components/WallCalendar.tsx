'use client';

import { useState, useCallback, useEffect } from 'react';
import styles from './WallCalendar.module.css';
import CalendarHero from './CalendarHero';
import CalendarGrid from './CalendarGrid';
import NotesSection from './NotesSection';

export interface DateRange {
  start: Date | null;
  end: Date | null;
}
export type SelectionState = 'idle' | 'selecting';

const MONTH_THEMES = [
  { label: 'January',   accent: 'hsl(199,89%,48%)' },
  { label: 'February',  accent: 'hsl(335,75%,52%)' },
  { label: 'March',     accent: 'hsl(145,60%,38%)' },
  { label: 'April',     accent: 'hsl(199,89%,48%)' },
  { label: 'May',       accent: 'hsl(90, 60%,36%)' },
  { label: 'June',      accent: 'hsl(42, 90%,46%)' },
  { label: 'July',      accent: 'hsl(24, 90%,50%)' },
  { label: 'August',    accent: 'hsl(4,  78%,50%)' },
  { label: 'September', accent: 'hsl(278,60%,50%)' },
  { label: 'October',   accent: 'hsl(32, 88%,46%)' },
  { label: 'November',  accent: 'hsl(205,65%,38%)' },
  { label: 'December',  accent: 'hsl(199,89%,48%)' },
];

function fmtDate(d: Date) {
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function WallCalendar() {
  const today = new Date();
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [range, setRange] = useState<DateRange>({ start: null, end: null });
  const [selState, setSelState] = useState<SelectionState>('idle');
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [animating, setAnimating] = useState(false);
  const [animDir, setAnimDir] = useState<'prev' | 'next'>('next');

  const month = viewDate.getMonth();
  const year  = viewDate.getFullYear();
  const theme = MONTH_THEMES[month];

  /* ── Notes persistence ── */
  useEffect(() => {
    try {
      const s = localStorage.getItem('wall-cal-notes-v2');
      if (s) setNotes(JSON.parse(s));
    } catch {}
  }, []);

  const saveNote = useCallback((key: string, val: string) => {
    setNotes(prev => {
      const next = { ...prev, [key]: val };
      try { localStorage.setItem('wall-cal-notes-v2', JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  const noteKey     = `${year}-${String(month + 1).padStart(2, '0')}`;
  const currentNote = notes[noteKey] ?? '';

  /* ── Month navigation ── */
  const navigate = (dir: -1 | 1) => {
    if (animating) return;
    setAnimDir(dir === -1 ? 'prev' : 'next');
    setAnimating(true);
    setTimeout(() => {
      setViewDate(d => new Date(d.getFullYear(), d.getMonth() + dir, 1));
      setRange({ start: null, end: null });
      setSelState('idle');
      setAnimating(false);
    }, 320);
  };

  /* ── Date range selection ── */
  const handleDayClick = useCallback((date: Date) => {
    if (selState === 'idle') {
      setRange({ start: date, end: null });
      setSelState('selecting');
    } else {
      if (range.start && date < range.start) {
        setRange({ start: date, end: range.start });
      } else {
        setRange(r => ({ ...r, end: date }));
      }
      setSelState('idle');
    }
  }, [selState, range.start]);

  const clearRange = () => {
    setRange({ start: null, end: null });
    setSelState('idle');
  };

  /* ── Range label ── */
  const rangeLabel = range.start && range.end
    ? `${fmtDate(range.start)} – ${fmtDate(range.end)}`
    : range.start
    ? `From ${fmtDate(range.start)} — pick end`
    : null;

  return (
    <div className={styles.page}>
      {/* ── Spring binding (SVG, constrained to card width) ── */}
      <div className={styles.springWrap}>
        <svg
          className={styles.springSvg}
          viewBox="0 0 520 28"
          preserveAspectRatio="none"
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Horizontal wire running through all loops */}
          <line x1="0" y1="14" x2="520" y2="14"
            stroke="hsl(220,10%,45%)"
            strokeWidth="2.5"
          />
          {/* Individual coil loops — 18 evenly spaced ellipses */}
          {Array.from({ length: 18 }).map((_, i) => {
            const cx = (i + 0.5) * (520 / 18);
            return (
              <g key={i}>
                {/* Back half of ring (behind the wire) */}
                <ellipse
                  cx={cx} cy={14} rx="10" ry="13"
                  fill="none"
                  stroke="hsl(220,10%,58%)"
                  strokeWidth="3"
                  strokeDasharray="31.4 31.4"
                  strokeDashoffset="15.7"
                />
                {/* Front half of ring (in front of the wire) */}
                <ellipse
                  cx={cx} cy={14} rx="10" ry="13"
                  fill="none"
                  stroke="hsl(220,10%,72%)"
                  strokeWidth="3"
                  strokeDasharray="31.4 31.4"
                  strokeDashoffset="-15.7"
                />
                {/* Highlight glint on top */}
                <ellipse
                  cx={cx} cy={4} rx="4" ry="2"
                  fill="none"
                  stroke="hsla(0,0%,100%,0.5)"
                  strokeWidth="1.2"
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Calendar card */}
      <div
        className={`${styles.card} ${animating ? styles[`anim_${animDir}`] : ''}`}
        style={{ '--accent': theme.accent } as React.CSSProperties}
      >
        {/* ── Hero photo (no nav overlays) ── */}
        <CalendarHero
          month={theme.label}
          year={year}
          accent={theme.accent}
        />

        {/* ── Nav strip: prev | range info | next ── */}
        <div className={styles.navStrip}>
          <button
            id="cal-prev"
            className={styles.navBtn}
            onClick={() => navigate(-1)}
            aria-label="Previous month"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M10 3L5 8L10 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>

          <div className={styles.rangeInfo}>
            {rangeLabel ? (
              <>
                <span className={styles.rangeLabel}>{rangeLabel}</span>
                <button
                  id="cal-clear"
                  className={styles.clearBtn}
                  onClick={clearRange}
                  aria-label="Clear selection"
                >×</button>
              </>
            ) : (
              <span className={styles.rangeHint}>
                {selState === 'selecting' ? 'Now pick end date…' : 'Click a date to start'}
              </span>
            )}
          </div>

          <button
            id="cal-next"
            className={styles.navBtn}
            onClick={() => navigate(1)}
            aria-label="Next month"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M6 3L11 8L6 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>

        {/* ── Body: Notes | divider | Calendar Grid ── */}
        <div className={styles.body}>
          <NotesSection
            value={currentNote}
            onChange={(val: string) => saveNote(noteKey, val)}
          />
          <div className={styles.divider} />
          <CalendarGrid
            viewDate={viewDate}
            today={today}
            range={range}
            selectionState={selState}
            onDayClick={handleDayClick}
          />
        </div>
      </div>
    </div>
  );
}
