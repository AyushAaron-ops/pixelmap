import * as XLSX from 'xlsx';
import './ExportButton.css';

export default function ExportButton({ capturedPoints, disabled }) {
  const handleExport = () => {
    if (!capturedPoints || capturedPoints.length === 0) return;

    const rows = capturedPoints.map((pt) => ({
      Point: pt.pointNumber,
      Pixel_X: pt.pixelX,
      Pixel_Y: pt.pixelY,
      Real_X: pt.realX,
      Real_Y: pt.realY,
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'PixelMap Data');

    // Column widths
    worksheet['!cols'] = [
      { wch: 8 },
      { wch: 14 },
      { wch: 14 },
      { wch: 18 },
      { wch: 18 },
    ];

    XLSX.writeFile(workbook, 'pixelmap_export.xlsx');
  };

  return (
    <button
      className="export-btn"
      onClick={handleExport}
      disabled={disabled || !capturedPoints || capturedPoints.length === 0}
      title={
        !capturedPoints || capturedPoints.length === 0
          ? 'Capture at least one point to export'
          : `Export ${capturedPoints.length} point(s) to Excel`
      }
    >
      <span className="export-btn-icon">XLS</span>
      <span>EXPORT TO EXCEL</span>
      {capturedPoints && capturedPoints.length > 0 && (
        <span className="export-btn-count">{capturedPoints.length}</span>
      )}
    </button>
  );
}
