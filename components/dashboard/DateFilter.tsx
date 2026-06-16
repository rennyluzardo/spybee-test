'use client';

import { useState, useCallback } from 'react';
import { DateRange, DateRangePreset } from '@/lib/types';

interface DateFilterProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
}

const PRESETS: { key: DateRangePreset; label: string }[] = [
  { key: 'all', label: 'Todo' },
  { key: 'today', label: 'Hoy' },
  { key: '30d', label: 'Últimos 30 días' },
  { key: '3m', label: 'Últimos 3 meses' },
  { key: 'custom', label: 'Personalizado' },
];

export default function DateFilter({ value, onChange }: DateFilterProps) {
  const [customOpen, setCustomOpen] = useState(false);
  const [customStart, setCustomStart] = useState(value.startDate || '');
  const [customEnd, setCustomEnd] = useState(value.endDate || '');

  const handlePreset = useCallback(
    (preset: DateRangePreset) => {
      if (preset !== 'custom') {
        setCustomOpen(false);
        onChange({ preset, startDate: null, endDate: null });
      } else {
        onChange({
          preset: 'custom',
          startDate: customStart || null,
          endDate: customEnd || null,
        });
        setCustomOpen(true);
      }
    },
    [onChange, customStart, customEnd]
  );

  const handleCustomCancel = useCallback(() => {
    setCustomOpen(false);
  }, []);

  const handleCustomApply = useCallback(() => {
    if (!customStart) return;
    onChange({
      preset: 'custom',
      startDate: customStart || null,
      endDate: customEnd || null,
    });
    setCustomOpen(false);
  }, [onChange, customStart, customEnd]);

  return (
    <div className="date-filter">
      {PRESETS.map((p) => (
        <button
          key={p.key}
          type="button"
          className={`btn btn-sm date-filter__preset ${
            value.preset === p.key ? 'btn-primary' : 'btn-ghost'
          }`}
          onClick={() => handlePreset(p.key)}
        >
          {p.label}
        </button>
      ))}

      {/* Custom dropdown */}
      {value.preset === 'custom' && customOpen && (
        <>
          <div className="date-filter__backdrop" onClick={handleCustomCancel} />
          <div className="date-filter__dropdown-panel">
            <div className="date-filter__dropdown-title">
              Seleccionar rango de fechas
            </div>
            <div className="date-filter__dropdown-inputs">
              <div>
                <label className="date-filter__dropdown-label">Desde</label>
                <input
                  type="date"
                  className="form-input date-filter__input"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                />
              </div>
              <span className="date-filter__dropdown-arrow">→</span>
              <div>
                <label className="date-filter__dropdown-label">Hasta</label>
                <input
                  type="date"
                  className="form-input date-filter__input"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                />
              </div>
            </div>
            <div className="date-filter__dropdown-actions">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={handleCustomCancel}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleCustomApply}
                disabled={!customStart}
              >
                Aplicar
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
