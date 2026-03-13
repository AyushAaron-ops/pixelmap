import { useState, useCallback } from 'react';
import { transformPoints } from '../utils/coordinateTransform.js';

export function usePointCapture(calibration) {
  const [rawPoints, setRawPoints] = useState([]); // [{ pixelX, pixelY }]

  const capturedPoints = calibration
    ? transformPoints(rawPoints, calibration)
    : rawPoints.map((pt, i) => ({
        pointNumber: i + 1,
        pixelX: pt.pixelX,
        pixelY: pt.pixelY,
        realX: null,
        realY: null,
      }));

  const addPoint = useCallback((pixelX, pixelY) => {
    setRawPoints((prev) => [...prev, { pixelX, pixelY }]);
  }, []);

  const undoLast = useCallback(() => {
    setRawPoints((prev) => prev.slice(0, -1));
  }, []);

  const clearAll = useCallback(() => {
    setRawPoints([]);
  }, []);

  return {
    rawPoints,
    capturedPoints,
    addPoint,
    undoLast,
    clearAll,
  };
}
