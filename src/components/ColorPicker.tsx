import type { CSSProperties } from 'react'
import { COLORS, type Color } from '../domain/shared/Color.ts'
import styles from './ColorPicker.module.css'

type ColorPickerProps = {
  value: Color
  onChange: (color: Color) => void
  disabled?: boolean
}

export function ColorPicker({ value, onChange, disabled = false }: ColorPickerProps) {
  return (
    <div className={styles.picker} role="listbox" aria-label="Color" aria-disabled={disabled}>
      {COLORS.map((color) => (
        <button
          key={color}
          type="button"
          role="option"
          aria-selected={color === value}
          data-selected={color === value}
          data-color={color}
          className={styles.swatch}
          disabled={disabled}
          onClick={() => {
            if (color !== value) {
              onChange(color)
            }
          }}
          aria-label={color}
          style={{ '--swatch-color': `var(--${color})` } as CSSProperties}
        />
      ))}
    </div>
  )
}
