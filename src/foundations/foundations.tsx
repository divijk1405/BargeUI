import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useTheme } from '../theme/useTheme';

/** Convert a computed `rgb(...)` / `rgba(...)` string to a `#rrggbb` hex. */
function rgbToHex(rgb: string): string {
  const nums = rgb.match(/\d+(\.\d+)?/g);
  if (!nums || nums.length < 3) return rgb;
  const toHex = (value: string | undefined): string =>
    Math.round(Number(value ?? 0))
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(nums[0])}${toHex(nums[1])}${toHex(nums[2])}`;
}

/** Read the resolved background color of an element so labels are always accurate. */
function useResolvedColor(): [React.RefObject<HTMLDivElement>, string] {
  const ref = useRef<HTMLDivElement>(null);
  const [hex, setHex] = useState('');
  const { theme } = useTheme();
  // Re-measure whenever the theme flips, since semantic tokens re-map.
  useLayoutEffect(() => {
    if (!ref.current) return;
    const bg = getComputedStyle(ref.current).backgroundColor;
    setHex(rgbToHex(bg));
  }, [theme]);
  return [ref, hex];
}

const labelStyle: React.CSSProperties = {
  fontFamily: 'var(--bui-font-mono)',
  fontSize: 'var(--bui-font-size-xs)',
  color: 'var(--bui-color-foreground-muted)',
};

/** A single color chip that displays its token name and resolved hex value. */
export function Swatch({ token, name }: { token: string; name?: string }): JSX.Element {
  const [ref, hex] = useResolvedColor();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bui-space-1)' }}>
      <div
        ref={ref}
        style={{
          width: 72,
          height: 56,
          borderRadius: 'var(--bui-radius-md)',
          background: `var(${token})`,
          border: '1px solid var(--bui-color-border)',
          boxShadow: 'var(--bui-shadow-sm)',
        }}
      />
      <span style={labelStyle}>{name ?? token.replace('--bui-', '')}</span>
      <span style={{ ...labelStyle, color: 'var(--bui-color-foreground-subtle)' }}>{hex}</span>
    </div>
  );
}

/** A labelled row of swatches for one color scale. */
export function ColorScale({ label, steps }: { label: string; steps: number[] }): JSX.Element {
  const prefix = label.toLowerCase();
  return (
    <section style={{ marginBottom: 'var(--bui-space-6)' }}>
      <h3 style={{ margin: '0 0 var(--bui-space-2)', fontSize: 'var(--bui-font-size-sm)' }}>
        {label}
      </h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--bui-space-3)' }}>
        {steps.map((step) => (
          <Swatch key={step} token={`--bui-${prefix}-${step}`} name={String(step)} />
        ))}
      </div>
    </section>
  );
}

/** Generic responsive grid wrapper for foundation samples. */
export function Grid({ children, min = 120 }: { children: ReactNode; min?: number }): JSX.Element {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(auto-fill, minmax(${min}px, 1fr))`,
        gap: 'var(--bui-space-4)',
        alignItems: 'end',
      }}
    >
      {children}
    </div>
  );
}

export { labelStyle };
