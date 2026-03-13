import { useState, useCallback, useRef, useEffect } from 'react';
import Header from './components/Header.jsx';
import ImageCanvas from './components/ImageCanvas.jsx';
import CalibrationPanel from './components/CalibrationPanel.jsx';
import PointsTable from './components/PointsTable.jsx';
import ExportButton from './components/ExportButton.jsx';
import { useCalibration } from './hooks/useCalibration.js';
import { usePointCapture } from './hooks/usePointCapture.js';
import './styles/globals.css';
import './App.css';

const STEPS = [
  { id: 1, label: 'UPLOAD IMAGE' },
  { id: 2, label: 'CALIBRATE' },
  { id: 3, label: 'CAPTURE POINTS' },
];

export default function App() {
  const [currentStep, setCurrentStep] = useState(1);
  const [imageFile, setImageFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const calibration = useCalibration();
  const pointCapture = usePointCapture(calibration.calibration);

  // Advance to step 2 once image is loaded
  const handleImageLoad = useCallback((file) => {
    setImageFile(file);
    setCurrentStep(2);
  }, []);

  // Advance to step 3 when calibration finishes
  const handleCalibrationClick = useCallback(
    (px, py) => {
      calibration.handleCalibrationClick(px, py);
    },
    [calibration]
  );

  // Advance to step 3 when calibration completes
  useEffect(() => {
    if (calibration.isComplete && currentStep === 2) {
      setCurrentStep(3);
    }
  }, [calibration.isComplete, currentStep]);



  // File drop / pick
  const handleFileDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer?.files?.[0] || e.target?.files?.[0];
      if (!file) return;
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return;
      handleImageLoad(file);
    },
    [handleImageLoad]
  );

  const handleFileChange = useCallback(
    (e) => {
      const file = e.target.files?.[0];
      if (file) handleImageLoad(file);
    },
    [handleImageLoad]
  );

  const handleReset = () => {
    setImageFile(null);
    setCurrentStep(1);
    calibration.resetCalibration();
    pointCapture.clearAll();
  };

  const handleCalibrationReset = () => {
    calibration.resetCalibration();
    pointCapture.clearAll();
    setCurrentStep(2);
  };

  // Determine canvas mode
  const canvasMode = currentStep === 2 ? 'calibration' : 'capture';

  return (
    <div className="app">
      <Header />

      <main className="app-main">
        {/* Step progress bar */}
        <div className="stepper">
          {STEPS.map((step, i) => (
            <div
              key={step.id}
              className={`stepper-step${currentStep === step.id ? ' active' : ''}${currentStep > step.id ? ' done' : ''}`}
            >
              <div className="stepper-num">{step.id}</div>
              <div className="stepper-label">{step.label}</div>
              {i < STEPS.length - 1 && <div className="stepper-connector" />}
            </div>
          ))}
        </div>

        {/* Step 1: Upload */}
        {currentStep === 1 && (
          <div className="upload-zone-container">
            <div
              className={`upload-zone${dragOver ? ' drag-over' : ''}`}
              onDrop={handleFileDrop}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />
              <div className="upload-icon">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                  <rect x="0.5" y="0.5" width="39" height="39" stroke="currentColor" strokeDasharray="4 4"/>
                  <path d="M20 10 L20 26 M13 17 L20 10 L27 17" stroke="currentColor" strokeWidth="1.5"/>
                  <path d="M10 30 L30 30" stroke="currentColor" strokeWidth="1.5"/>
                </svg>
              </div>
              <div className="upload-label">DRAG AND DROP IMAGE</div>
              <div className="upload-sublabel">or click to browse — JPG, PNG, WEBP</div>
            </div>
          </div>
        )}

        {/* Steps 2 & 3: Canvas + panels */}
        {currentStep >= 2 && imageFile && (
          <div className="workspace">
            <div className="workspace-canvas-col">
              <ImageCanvas
                imageFile={imageFile}
                mode={canvasMode}
                isAwaitingClick={calibration.isAwaitingClick}
                calibrationMarkers={calibration.allCalibrationMarkers}
                capturedPoints={pointCapture.capturedPoints}
                onCalibrationClick={handleCalibrationClick}
                onCaptureClick={pointCapture.addPoint}
              />

              {/* Step 3 controls */}
              {currentStep === 3 && (
                <div className="capture-controls">
                  <button
                    className="ctrl-btn ctrl-btn--secondary"
                    onClick={pointCapture.undoLast}
                    disabled={pointCapture.rawPoints.length === 0}
                  >
                    UNDO LAST
                  </button>
                  <button
                    className="ctrl-btn ctrl-btn--secondary"
                    onClick={pointCapture.clearAll}
                    disabled={pointCapture.rawPoints.length === 0}
                  >
                    CLEAR ALL
                  </button>
                  <div className="capture-hint">
                    Click image to place markers
                  </div>
                  <ExportButton
                    capturedPoints={pointCapture.capturedPoints}
                  />
                </div>
              )}
            </div>

            <div className="workspace-side-col">
              {/* Calibration */}
              <CalibrationPanel
                substep={calibration.substep}
                substepLabel={calibration.substepLabel}
                isAwaitingValue={calibration.isAwaitingValue}
                confirmValue={calibration.confirmValue}
                resetCalibration={handleCalibrationReset}
                allCalibrationMarkers={calibration.allCalibrationMarkers}
              />

              {/* Points table (step 3) */}
              {currentStep === 3 && (
                <PointsTable capturedPoints={pointCapture.capturedPoints} />
              )}

              {/* Global reset */}
              <div className="sidebar-footer">
                <button className="ctrl-btn ctrl-btn--ghost" onClick={handleReset}>
                  NEW IMAGE
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}