import { useRef, useEffect, useCallback, useState } from 'react';
import './ImageCanvas.css';

const MARKER_RADIUS = 7;
const LABEL_OFFSET = 12;

export default function ImageCanvas({
  imageFile,
  mode, // 'calibration' | 'capture'
  isAwaitingClick,
  calibrationMarkers,
  capturedPoints,
  onCalibrationClick,
  onCaptureClick,
}) {
  const canvasRef = useRef(null);
  const imageRef = useRef(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [canvasSize, setCanvasSize] = useState({ w: 0, h: 0 });

  // Track mouse position for crosshair
  const [mouse, setMouse] = useState(null);

  // Load image
  useEffect(() => {
    if (!imageFile) return;
    const url = URL.createObjectURL(imageFile);
    const img = new Image();
    img.onload = () => {
      imageRef.current = img;
      setImgLoaded(true);
    };
    img.src = url;
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  // Compute canvas size to fit container while maintaining aspect ratio
  const computeSize = useCallback(() => {
    if (!imageRef.current || !canvasRef.current) return;
    const container = canvasRef.current.parentElement;
    const maxW = container.clientWidth;
    const ratio = imageRef.current.height / imageRef.current.width;
    const w = maxW;
    const h = Math.round(w * ratio);
    setCanvasSize({ w, h });
  }, []);

  useEffect(() => {
    if (!imgLoaded) return;
    computeSize();
    const ro = new ResizeObserver(computeSize);
    if (canvasRef.current?.parentElement) {
      ro.observe(canvasRef.current.parentElement);
    }
    return () => ro.disconnect();
  }, [imgLoaded, computeSize]);

  // Draw everything
  useEffect(() => {
    if (!imgLoaded || !canvasRef.current || canvasSize.w === 0) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const { w, h } = canvasSize;
    canvas.width = w;
    canvas.height = h;

    // Draw image
    ctx.drawImage(imageRef.current, 0, 0, w, h);

    // Draw calibration markers
    calibrationMarkers.forEach((marker) => {
      const cx = (marker.pixelX / imageRef.current.width) * w;
      const cy = (marker.pixelY / imageRef.current.height) * h;
      const color = marker.type === 'x' ? '#ff4444' : '#4488ff';

      if (marker.type === 'x') {
        // Horizontal line
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.moveTo(0, cy);
        ctx.lineTo(w, cy);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        // Vertical line
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.moveTo(cx, 0);
        ctx.lineTo(cx, h);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Dot
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();

      // Label
      ctx.font = 'bold 11px "Space Mono", monospace';
      ctx.fillStyle = color;
      ctx.fillText(marker.label, cx + LABEL_OFFSET, cy - LABEL_OFFSET);
    });

    // Draw captured points
    capturedPoints.forEach((pt) => {
      const cx = (pt.pixelX / imageRef.current.width) * w;
      const cy = (pt.pixelY / imageRef.current.height) * h;
      const color = '#f5a623';

      // Circle
      ctx.beginPath();
      ctx.arc(cx, cy, MARKER_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(245,166,35,0.2)';
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Number
      ctx.font = 'bold 10px "Space Mono", monospace';
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pt.pointNumber, cx, cy);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    });

    // Crosshair overlay
    if (isAwaitingClick && mouse) {
      ctx.save();
      ctx.strokeStyle = 'rgba(245,166,35,0.7)';
      ctx.lineWidth = 1;
      ctx.setLineDash([]);
      // Horizontal
      ctx.beginPath();
      ctx.moveTo(0, mouse.y);
      ctx.lineTo(w, mouse.y);
      ctx.stroke();
      // Vertical
      ctx.beginPath();
      ctx.moveTo(mouse.x, 0);
      ctx.lineTo(mouse.x, h);
      ctx.stroke();
      // Center dot
      ctx.beginPath();
      ctx.arc(mouse.x, mouse.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(245,166,35,0.9)';
      ctx.fill();
      ctx.restore();
    }
  }, [imgLoaded, canvasSize, calibrationMarkers, capturedPoints, isAwaitingClick, mouse]);

  const getImageCoords = useCallback(
    (e) => {
      if (!canvasRef.current || !imageRef.current) return null;
      const rect = canvasRef.current.getBoundingClientRect();
      const canvasX = e.clientX - rect.left;
      const canvasY = e.clientY - rect.top;
      const pixelX = (canvasX / canvasSize.w) * imageRef.current.width;
      const pixelY = (canvasY / canvasSize.h) * imageRef.current.height;
      return { canvasX, canvasY, pixelX, pixelY };
    },
    [canvasSize]
  );

  const handleMouseMove = useCallback(
    (e) => {
      if (!isAwaitingClick && mode !== 'capture') {
        setMouse(null);
        return;
      }
      const coords = getImageCoords(e);
      if (coords) setMouse({ x: coords.canvasX, y: coords.canvasY });
    },
    [isAwaitingClick, mode, getImageCoords]
  );

  const handleMouseLeave = useCallback(() => setMouse(null), []);

  const handleClick = useCallback(
    (e) => {
      const coords = getImageCoords(e);
      if (!coords) return;
      if (mode === 'calibration' && isAwaitingClick) {
        onCalibrationClick(coords.pixelX, coords.pixelY);
      } else if (mode === 'capture') {
        onCaptureClick(coords.pixelX, coords.pixelY);
      }
    },
    [mode, isAwaitingClick, getImageCoords, onCalibrationClick, onCaptureClick]
  );

  const showCrosshair = isAwaitingClick || mode === 'capture';

  if (!imageFile) return null;

  return (
    <div className="canvas-wrapper">
      <canvas
        ref={canvasRef}
        className={`image-canvas${showCrosshair ? ' crosshair' : ''}`}
        style={{ width: canvasSize.w || '100%', height: canvasSize.h || 'auto' }}
        onClick={handleClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      />
    </div>
  );
}
