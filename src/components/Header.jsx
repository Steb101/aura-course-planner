// src/components/Header.jsx
export default function Header() {
  return (
    <header className="app">
      <div className="head-inner">
        <div className="logo" aria-hidden="true">✦</div>
        <div className="brand">
          <h1>Aura</h1>
          <p>Course Discovery &amp; Scheduling</p>
        </div>
        <div className="head-right">
          <span className="catalog-note">📖 UCI sample catalog data</span>
          <span className="persona">👤 CS Major — Year 2</span>
        </div>
      </div>
    </header>
  );
}
