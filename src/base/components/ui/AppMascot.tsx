'use client';

import Image from 'next/image';
import type { MascotMood } from '@/base/constants/mascot';
import assistantAvatar from './assistant.png';
import styles from './AppMascot.module.css';

export type { MascotMood } from '@/base/constants/mascot';

interface AppMascotProps { size?: number; mood?: MascotMood; decorative?: boolean }

const AppMascot = ({ size = 112, mood = 'welcome', decorative = true }: AppMascotProps) => (
  <Image src={mood === 'assistant' ? assistantAvatar : `/mascot/chibi-brand/${mood}.png`} alt={decorative ? '' : 'Vi Vu'}
    width={size} height={size} className={styles.mascot} data-mood={mood} draggable={false} />
);
export default AppMascot;
