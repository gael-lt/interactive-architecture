import { SHAPES, type Shape } from '../Shape';
import styles from './ShapePicker.module.css';

function ShapeIcon({ shape }: { shape: Shape }) {
  switch (shape) {
    case 'square':
      return (
        <svg viewBox="0 0 12 12" className={styles.icon}>
          <rect x="1" y="1" width="10" height="10" />
        </svg>
      );
    case 'triangle':
      return (
        <svg viewBox="0 0 12 12" className={styles.icon}>
          <polygon points="6,1 11,10 1,10" />
        </svg>
      );
    case 'circle':
      return (
        <svg viewBox="0 0 12 12" className={styles.icon}>
          <circle cx="6" cy="6" r="5" />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 12 12" className={styles.icon}>
          <polygon points="6,1 7.2,4.2 11,4.5 8,6.8 9,10.5 6,8.5 3,10.5 4,6.8 1,4.5 4.8,4.2" />
        </svg>
      );
  }
}

type ShapePickerProps = {
  value: Shape;
  onChange: (shape: Shape) => void;
};

export function ShapePicker({ value, onChange }: ShapePickerProps) {
  return (
    <div className={styles.picker} role="listbox" aria-label="Shape">
      {SHAPES.map((shape) => (
        <button
          key={shape}
          type="button"
          role="option"
          aria-selected={shape === value}
          data-selected={shape === value}
          data-shape={shape}
          className={styles.swatch}
          onClick={() => {
            if (shape !== value) {
              onChange(shape);
            }
          }}
          aria-label={shape}
        >
          <ShapeIcon shape={shape} />
        </button>
      ))}
    </div>
  );
}
