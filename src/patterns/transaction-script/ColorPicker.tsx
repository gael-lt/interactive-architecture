import { COLORS, type Color } from '../Color';
import styles from './ColorPicker.module.css';

type ColorPickerProps = {
  value: Color;
  onChange: (color: Color) => void;
};

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  return (
    <div className={styles.picker} role="listbox" aria-label="Color">
      {COLORS.map((color) => (
        <button
          key={color}
          type="button"
          role="option"
          aria-selected={color === value}
          data-selected={color === value}
          data-color={color}
          className={styles.swatch}
          onClick={() => {
            if (color !== value) {
              onChange(color);
            }
          }}
          aria-label={color}
          style={{ '--swatch-color': `var(--${color})` } as React.CSSProperties}
        />
      ))}
    </div>
  );
}
