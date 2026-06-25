import React, { useState, useRef, useCallback, memo } from "react";
import { Columns } from "lucide-react";
import { useOutsideClick } from "../hooks/useOutsideClick";

export interface ColDef {
  key: string;
  label: string;
  required?: boolean; // cannot be hidden
}

interface Props {
  columns: ColDef[];
  visible: Set<string>;
  onChange: (visible: Set<string>) => void;
}

export default function ColumnPicker({ columns, visible, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useOutsideClick(ref, () => setOpen(false));

  const toggle = useCallback(
    (key: string) => {
      const next = new Set(visible);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      onChange(next);
    },
    [visible, onChange],
  );

  const showAll  = useCallback(() => onChange(new Set(columns.map(c => c.key))), [columns, onChange]);
  const resetAll = useCallback(
    () => onChange(new Set(columns.filter(c => c.required).map(c => c.key))),
    [columns, onChange],
  );

  const visibleCount = columns.filter(c => visible.has(c.key)).length;

  return (
    <div ref={ref} className="col-picker">
      <button
        className="btn-secondary"
        onClick={() => setOpen(o => !o)}
        title="Choose columns"
        style={{ gap: 6 }}
      >
        <Columns size={14} />
        Columns
        <span className="col-picker-badge">{visibleCount}</span>
      </button>

      {open && (
        <div className="col-picker-dropdown">
          <div className="col-picker-header">Show / Hide Columns</div>
          {columns.map(col => (
            <label
              key={col.key}
              className={`col-picker-item${col.required ? " col-picker-item--disabled" : ""}`}
            >
              <input
                type="checkbox"
                checked={visible.has(col.key)}
                disabled={col.required}
                onChange={() => !col.required && toggle(col.key)}
              />
              {col.label}
              {col.required && (
                <span className="col-picker-item-hint">(required)</span>
              )}
            </label>
          ))}
          <div className="col-picker-footer">
            <button className="col-picker-action col-picker-action--primary" onClick={showAll}>
              Show all
            </button>
            <button className="col-picker-action col-picker-action--muted" onClick={resetAll}>
              Reset
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Convenience hook – initialise with all columns visible */
export function useColumnPicker(columns: ColDef[]) {
  const [visible, setVisible] = useState<Set<string>>(
    () => new Set(columns.map(c => c.key)),
  );
  const show = useCallback((key: string) => visible.has(key), [visible]);
  return { visible, setVisible, show };
}
