import './Header.css';

export default function Header() {
  return (
    <header className="header">
      <div className="header-brand">
        <span className="header-wordmark">PixelMap</span>
        <span className="header-attribution">by Ayush Shahapurkar</span>
      </div>
      <div className="header-tagline">
        Extract real-world coordinates from any image
      </div>
    </header>
  );
}
