import { useState, useCallback } from 'react';

/**
 * Calibration substeps:
 *   'x1' — click first X-axis reference point
 *   'x1val' — enter real-world value for X1
 *   'x2' — click second X-axis reference point
 *   'x2val' — enter real-world value for X2
 *   'y1' — click first Y-axis reference point
 *   'y1val' — enter real-world value for Y1
 *   'y2' — click second Y-axis reference point
 *   'y2val' — enter real-world value for Y2
 *   'done' — calibration complete
 */
const SUBSTEPS = ['x1', 'x1val', 'x2', 'x2val', 'y1', 'y1val', 'y2', 'y2val', 'done'];

export function useCalibration() {
  const [substep, setSubstep] = useState('x1');
  const [xPoint1, setXPoint1] = useState(null); // { pixelX, pixelY, realValue }
  const [xPoint2, setXPoint2] = useState(null);
  const [yPoint1, setYPoint1] = useState(null);
  const [yPoint2, setYPoint2] = useState(null);

  const [pendingPixel, setPendingPixel] = useState(null); // pixel coords waiting for real value input

  const isComplete = substep === 'done';

  const calibration = isComplete
    ? { xPoint1, xPoint2, yPoint1, yPoint2 }
    : null;

  /**
   * Called when user clicks on the canvas during calibration.
   * Records pixel position and advances to value-input substep.
   */
  const handleCalibrationClick = useCallback(
    (pixelX, pixelY) => {
      if (substep === 'x1') {
        setPendingPixel({ pixelX, pixelY });
        setSubstep('x1val');
      } else if (substep === 'x2') {
        setPendingPixel({ pixelX, pixelY });
        setSubstep('x2val');
      } else if (substep === 'y1') {
        setPendingPixel({ pixelX, pixelY });
        setSubstep('y1val');
      } else if (substep === 'y2') {
        setPendingPixel({ pixelX, pixelY });
        setSubstep('y2val');
      }
    },
    [substep]
  );

  /**
   * Called when user confirms a real-world value for a calibration point.
   */
  const confirmValue = useCallback(
    (realValue) => {
      const val = parseFloat(realValue);
      if (isNaN(val)) return;

      if (substep === 'x1val') {
        setXPoint1({ ...pendingPixel, realValue: val });
        setPendingPixel(null);
        setSubstep('x2');
      } else if (substep === 'x2val') {
        setXPoint2({ ...pendingPixel, realValue: val });
        setPendingPixel(null);
        setSubstep('y1');
      } else if (substep === 'y1val') {
        setYPoint1({ ...pendingPixel, realValue: val });
        setPendingPixel(null);
        setSubstep('y2');
      } else if (substep === 'y2val') {
        setYPoint2({ ...pendingPixel, realValue: val });
        setPendingPixel(null);
        setSubstep('done');
      }
    },
    [substep, pendingPixel]
  );

  const resetCalibration = useCallback(() => {
    setSubstep('x1');
    setXPoint1(null);
    setXPoint2(null);
    setYPoint1(null);
    setYPoint2(null);
    setPendingPixel(null);
  }, []);

  /**
   * Returns true if canvas clicks should be captured for calibration.
   */
  const isAwaitingClick =
    substep === 'x1' || substep === 'x2' || substep === 'y1' || substep === 'y2';

  /**
   * Returns true if real-value input is needed.
   */
  const isAwaitingValue =
    substep === 'x1val' || substep === 'x2val' || substep === 'y1val' || substep === 'y2val';

  const substepLabel = {
    x1: 'Click X-axis reference point 1',
    x1val: 'Enter real-world X value for point 1',
    x2: 'Click X-axis reference point 2',
    x2val: 'Enter real-world X value for point 2',
    y1: 'Click Y-axis reference point 1',
    y1val: 'Enter real-world Y value for point 1',
    y2: 'Click Y-axis reference point 2',
    y2val: 'Enter real-world Y value for point 2',
    done: 'Calibration complete',
  }[substep];

  const allCalibrationMarkers = [
    xPoint1 ? { ...xPoint1, type: 'x', label: 'X1' } : null,
    xPoint2 ? { ...xPoint2, type: 'x', label: 'X2' } : null,
    yPoint1 ? { ...yPoint1, type: 'y', label: 'Y1' } : null,
    yPoint2 ? { ...yPoint2, type: 'y', label: 'Y2' } : null,
  ].filter(Boolean);

  return {
    substep,
    substepLabel,
    isComplete,
    isAwaitingClick,
    isAwaitingValue,
    calibration,
    allCalibrationMarkers,
    handleCalibrationClick,
    confirmValue,
    resetCalibration,
  };
}
