import type { CSSProperties } from 'react';
import type { DoorStyle, MediaRef, Rect } from '../types';

export interface DoorVisual {
  label: string;
  style: DoorStyle;
  front: MediaRef | null;
  back: MediaRef | null;
}

interface Props {
  door: DoorVisual;
  rect: Rect;
  defaults?: DoorStyle;
  open: boolean;
  animate?: boolean;
  denied?: boolean;
  locked?: boolean;
  badge?: string;
  ariaLabel: string;
  onClick?: (el: HTMLButtonElement) => void;
}

export function doorCssVars(style: DoorStyle, defaults: DoorStyle = {}): CSSProperties {
  const s = { ...defaults, ...style };
  return {
    ['--door-color' as string]: s.color ?? undefined,
    ['--label-color' as string]: s.labelColor ?? undefined,
  };
}

export function doorClasses(style: DoorStyle, defaults: DoorStyle = {}) {
  const s = { ...defaults, ...style };
  return `shape-${s.shape ?? 'rounded'} label-${s.labelSize ?? 'm'}`;
}

/** En fysisk lucka: framsidan fälls upp kring vänster kant och avslöjar bilden bakom. */
export function Door({ door, rect, defaults, open, animate, denied, locked, badge, ariaLabel, onClick }: Props) {
  const style: CSSProperties = {
    left: `${rect.x * 100}%`,
    top: `${rect.y * 100}%`,
    width: `${rect.w * 100}%`,
    height: `${rect.h * 100}%`,
    ...doorCssVars(door.style, defaults),
    // Längsta ordet styr textstorleken så att långa namn på bonusluckor ryms.
    ['--chars' as string]: Math.max(2, ...door.label.split(/\s+/).map((w) => w.length)),
  };
  return (
    <button
      type="button"
      className={`door ${doorClasses(door.style, defaults)} ${open ? 'is-open' : ''} ${animate ? 'is-animating' : ''} ${denied ? 'is-denied' : ''} ${locked ? 'is-locked' : ''}`}
      style={style}
      onClick={(e) => onClick?.(e.currentTarget)}
      aria-label={ariaLabel}
    >
      <span className="door__hole" style={door.back ? { backgroundImage: `url(${door.back.url})` } : undefined} aria-hidden="true" />
      <span className="door__leaf" aria-hidden="true">
        <span className={`door__front ${door.front ? 'has-image' : ''}`} style={door.front ? { backgroundImage: `url(${door.front.url})` } : undefined}>
          <span className="door__label">{door.label}</span>
        </span>
        <span className="door__inside" />
      </span>
      {badge && <span className="door__badge">{badge}</span>}
    </button>
  );
}
