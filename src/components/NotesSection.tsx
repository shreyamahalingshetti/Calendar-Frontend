'use client';

import { useRef, useEffect } from 'react';
import styles from './NotesSection.module.css';

interface Props {
  value: string;
  onChange: (val: string) => void;
}

const LINE_COUNT = 7;

export default function NotesSection({ value, onChange }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <div className={styles.wrap}>
      <p className={styles.label}>Notes</p>

      <div className={styles.lined}>
        {/* Ruled lines as background */}
        <div className={styles.lines} aria-hidden>
          {Array.from({ length: LINE_COUNT }).map((_, i) => (
            <div key={i} className={styles.rule} />
          ))}
        </div>
        <textarea
          ref={ref}
          id="notes-textarea"
          className={styles.ta}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder=""
          aria-label="Monthly notes"
          spellCheck
        />
      </div>
    </div>
  );
}
