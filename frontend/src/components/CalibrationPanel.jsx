import { useState } from 'react';
import './CalibrationPanel.css';

const SUBSTEP_META = [
  { key: 'x1',    axis: 'X', index: 1, phase: 'click',  color: 'x' },
  { key: 'x1val', axis: 'X', index: 1, phase: 'value',  color: 'x' },
  { key: 'x2',    axis: 'X', index: 2, phase: 'click',  color: 'x' },
  { key: 'x2val', axis: 'X', index: 2, phase: 'value',  color: 'x' },
  { key: 'y1',    axis: 'Y', index: 1, phase: 'click',  color: 'y' },
  { key: 'y1val', axis: 'Y', index: 1, phase: 'value',  color: 'y' },
  { key: 'y2',    axis: 'Y', index: 2, phase: 'click',  color: 'y' },
  { key: 'y2val', axis: 'Y', index: 2, phase: 'value',  color: 'y' },
  { key: 'done',  axis: null, index: null, phase: 'done', color: null },
];

export default function CalibrationPanel({
  substep,
  substepLabel,
  isAwaitingValue,
  confirmValue,
  resetCalibration,
  allCalibrationMarkers,
}) {
  const [inputVal, setInputVal] = useState('');

  const currentMeta = SUBSTEP_META.find((s) => s.key === substep);
  const isDone = substep === 'done';

  const handleConfirm = () => {
    if (!inputVal.trim()) return;
    confirmValue(inputVal);
    setInputVal('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleConfirm();
  };

  const completedKeys = SUBSTEP_META.slice(
    0,
    SUBSTEP_META.findIndex((s) => s.key === substep)
  ).map((s) => s.key);

  return (
    <div className="cal-panel">
      <div className="cal-panel-header">
        <span className="cal-panel-title">CALIBRATION</span>
        <button className="cal-reset-btn" onClick={resetCalibration} title="Reset calibration">
          RESET
        </button>
      </div>

      {/* Progress track */}
      <div className="cal-progress">
        {SUBSTEP_META.filter((s) => s.phase !== 'done').map((s, i) => {
          const isActive = s.key === substep;
          const isDoneStep = completedKeys.includes(s.key);
          return (
            <div
              key={s.key}
              className={`cal-prog-step${isActive ? ' active' : ''}${isDoneStep ? ' done' : ''}`}
              title={`${s.axis}${s.index} ${s.phase}`}
            >
              <div className={`cal-prog-dot cal-prog-dot--${s.color}`} />
            </div>
          );
        })}
      </div>

      {/* Current instruction */}
      {!isDone && (
        <div className="cal-instruction">
          <span className={`cal-axis-badge cal-axis-badge--${currentMeta?.color}`}>
            {currentMeta?.axis}{currentMeta?.index}
          </span>
          <span className="cal-instruction-text">{substepLabel}</span>
        </div>
      )}

      {/* Value input */}
      {isAwaitingValue && (
        <div className="cal-value-input">
          <label className="cal-input-label">
            REAL-WORLD VALUE ({currentMeta?.axis})
          </label>
          <div className="cal-input-row">
            <input
              type="number"
              className="cal-input"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="0.00"
              autoFocus
            />
            <button className="cal-confirm-btn" onClick={handleConfirm}>
              CONFIRM
            </button>
          </div>
        </div>
      )}

      {/* Captured calibration points summary */}
      {allCalibrationMarkers.length > 0 && (
        <div className="cal-markers-summary">
          <div className="cal-summary-header">REFERENCE POINTS</div>
          <table className="cal-summary-table">
            <thead>
              <tr>
                <th>REF</th>
                <th>PIX X</th>
                <th>PIX Y</th>
                <th>REAL</th>
              </tr>
            </thead>
            <tbody>
              {allCalibrationMarkers.map((m) => (
                <tr key={m.label}>
                  <td className={`cal-ref-label cal-ref-label--${m.type}`}>{m.label}</td>
                  <td>{m.pixelX.toFixed(1)}</td>
                  <td>{m.pixelY.toFixed(1)}</td>
                  <td>{m.realValue !== undefined ? m.realValue : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isDone && (
        <div className="cal-done-badge">
          CALIBRATION LOCKED
        </div>
      )}
    </div>
  );
}
