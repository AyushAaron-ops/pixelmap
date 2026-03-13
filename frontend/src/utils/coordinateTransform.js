/**
 * coordinateTransform.js
 * Pixel-space to real-world coordinate conversion using linear interpolation.
 *
 * Mirrors the logic in backend/services/coordinate_service.py
 */

/**
 * @typedef {Object} CalibrationPoint
 * @property {number} pixelX
 * @property {number} pixelY
 * @property {number} realValue
 */

/**
 * @typedef {Object} Calibration
 * @property {CalibrationPoint} xPoint1
 * @property {CalibrationPoint} xPoint2
 * @property {CalibrationPoint} yPoint1
 * @property {CalibrationPoint} yPoint2
 */

/**
 * Convert a single pixel coordinate pair to real-world coordinates.
 *
 * For X axis:
 *   real_x = x_val_1 + ((pixel_x - x_pix_1) * (x_val_2 - x_val_1) / (x_pix_2 - x_pix_1))
 *
 * For Y axis:
 *   real_y = y_val_1 + ((pixel_y - y_pix_1) * (y_val_2 - y_val_1) / (y_pix_2 - y_pix_1))
 *
 * @param {number} pixelX
 * @param {number} pixelY
 * @param {Calibration} calibration
 * @returns {{ realX: number, realY: number }}
 */
export function pixelToReal(pixelX, pixelY, calibration) {
  const { xPoint1, xPoint2, yPoint1, yPoint2 } = calibration;

  let realX;
  const dxPix = xPoint2.pixelX - xPoint1.pixelX;
  if (dxPix === 0) {
    realX = xPoint1.realValue;
  } else {
    realX =
      xPoint1.realValue +
      ((pixelX - xPoint1.pixelX) * (xPoint2.realValue - xPoint1.realValue)) / dxPix;
  }

  let realY;
  const dyPix = yPoint2.pixelY - yPoint1.pixelY;
  if (dyPix === 0) {
    realY = yPoint1.realValue;
  } else {
    realY =
      yPoint1.realValue +
      ((pixelY - yPoint1.pixelY) * (yPoint2.realValue - yPoint1.realValue)) / dyPix;
  }

  return { realX, realY };
}

/**
 * Transform an array of pixel points to real-world coordinates.
 *
 * @param {Array<{pixelX: number, pixelY: number}>} points
 * @param {Calibration} calibration
 * @returns {Array<{pointNumber: number, pixelX: number, pixelY: number, realX: number, realY: number}>}
 */
export function transformPoints(points, calibration) {
  return points.map((pt, i) => {
    const { realX, realY } = pixelToReal(pt.pixelX, pt.pixelY, calibration);
    return {
      pointNumber: i + 1,
      pixelX: pt.pixelX,
      pixelY: pt.pixelY,
      realX: parseFloat(realX.toFixed(6)),
      realY: parseFloat(realY.toFixed(6)),
    };
  });
}

/**
 * Check whether calibration data is complete and valid.
 * @param {Calibration|null} calibration
 * @returns {boolean}
 */
export function isCalibrationValid(calibration) {
  if (!calibration) return false;
  const { xPoint1, xPoint2, yPoint1, yPoint2 } = calibration;
  if (!xPoint1 || !xPoint2 || !yPoint1 || !yPoint2) return false;
  if (xPoint1.pixelX === xPoint2.pixelX) return false;
  if (yPoint1.pixelY === yPoint2.pixelY) return false;
  return true;
}
