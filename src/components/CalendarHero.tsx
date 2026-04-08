'use client';

import Image from 'next/image';
import styles from './CalendarHero.module.css';

interface Props {
  month: string;
  year: number;
  accent: string;
}

export default function CalendarHero({ month, year, accent }: Props) {
  return (
    <div className={styles.hero} style={{ '--accent': accent } as React.CSSProperties}>

      {/* ── Photo ── */}
      <div className={styles.photoWrap}>
        <Image
          src="/hero.png"
          alt={`${month} ${year}`}
          fill
          priority
          sizes="520px"
          style={{ objectFit: 'cover', objectPosition: 'center 25%' }}
        />
        {/* subtle gradient so bottom corners don't jar with the chevron */}
        <div className={styles.photoGrad} />
      </div>

      {/* ── Double-peak chevron (SVG zigzag, matching reference) ── */}
      <div className={styles.chevronWrap}>
        <svg
          className={styles.chevronSvg}
          viewBox="0 0 520 90"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {/* Two upward peaks — left peak ~ 25% width, valley at ~50%, right peak ~ 75% */}
          <polygon
            points="0,90 0,55 130,12 260,68 390,12 520,55 520,90"
            fill={accent}
          />
        </svg>

        {/* Month + year label sits over the right-side peak area */}
        <div className={styles.monthBadge}>
          <span className={styles.yearTxt}>{year}</span>
          <span className={styles.monthTxt}>{month.toUpperCase()}</span>
        </div>
      </div>
    </div>
  );
}
