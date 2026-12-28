'use client';

import { ButtonBase } from '@mui/material';
import styles from './AppThemeToggle.module.css';

interface AppThemeToggleProps {
  dark: boolean;
  label: string;
  disabled?: boolean;
  onChange: (dark: boolean) => void;
}

export default function AppThemeToggle({ dark, label, disabled = false, onChange }: AppThemeToggleProps) {
  return (
    <ButtonBase
      role="switch"
      aria-checked={dark}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!dark)}
      sx={{
        width: 'clamp(68px, 20vw, 84px)',
        height: 44,
        flexShrink: 0,
        borderRadius: '999px',
        '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 3 },
      }}
    >
      <svg className={styles.sky} viewBox="0 0 104 48" aria-hidden="true" focusable="false">
        <g fill="#fff">
          <g className={styles.clouds}>
            <path opacity=".65" d="M45 48v-8q4-7 12-5a10 10 0 0 1 19-4q8-3 13 3l15-1v15z" />
            <path opacity=".85" d="M69 20a5 5 0 0 1 5-6 7 7 0 0 1 13-1 5 5 0 0 1 6 7z" />
          </g>
          <path className={styles.foreground} d="M50 48a10 10 0 0 1 14-7 10 10 0 0 1 15-5 12 12 0 0 1 17-9q6-5 12-3v24z" />
          <g className={styles.stars}>
            <path d="M18 8q1 6 6 6-5 1-6 6-1-5-6-6 5 0 6-6Z" />
            <path d="M39 25q1 5 5 5-4 1-5 5-1-4-5-5 4 0 5-5Z" />
            <path d="M50 8q.5 4 4 4-3.5.5-4 4-.5-3.5-4-4 3.5 0 4-4Z" />
            <circle cx="15" cy="31" r="1.4" />
            <circle cx="32" cy="16" r="1.2" />
            <circle cx="26" cy="38" r="1" />
            <circle cx="56" cy="25" r=".9" />
          </g>
        </g>
        <g className={styles.orbit}>
          <circle cx="24" cy="24" r="42" fill="#fff" opacity=".09" />
          <circle cx="24" cy="24" r="32" fill="#fff" opacity=".13" />
          <circle cx="24" cy="26" r="20" fill="#17264a" opacity=".16" />
          <circle className={styles.disc} cx="24" cy="24" r="19" strokeWidth="2" />
          <g className={styles.craters} fill="#aab9d1">
            <circle cx="17" cy="19" r="4.5" />
            <circle cx="30" cy="28" r="3.5" />
            <circle cx="20" cy="34" r="2" />
          </g>
        </g>
      </svg>
    </ButtonBase>
  );
}
