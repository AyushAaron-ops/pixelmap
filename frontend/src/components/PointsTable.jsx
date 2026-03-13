import './PointsTable.css';

export default function PointsTable({ capturedPoints }) {
  if (capturedPoints.length === 0) {
    return (
      <div className="points-table-empty">
        No points captured yet. Click on the image to place markers.
      </div>
    );
  }

  return (
    <div className="points-table-wrapper">
      <div className="points-table-header">
        <span className="points-table-title">CAPTURED POINTS</span>
        <span className="points-table-count">{capturedPoints.length} PTS</span>
      </div>
      <div className="points-table-scroll">
        <table className="points-table">
          <thead>
            <tr>
              <th>#</th>
              <th>PIX X</th>
              <th>PIX Y</th>
              <th>REAL X</th>
              <th>REAL Y</th>
            </tr>
          </thead>
          <tbody>
            {capturedPoints.map((pt) => (
              <tr key={pt.pointNumber}>
                <td className="pt-num">{pt.pointNumber}</td>
                <td>{pt.pixelX.toFixed(2)}</td>
                <td>{pt.pixelY.toFixed(2)}</td>
                <td className="pt-real">
                  {pt.realX !== null ? pt.realX.toFixed(4) : '—'}
                </td>
                <td className="pt-real">
                  {pt.realY !== null ? pt.realY.toFixed(4) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
