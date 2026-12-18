export default function Header() {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <a className="brand" href="#main">
          <span className="brand-icon">◉</span> orbit
          <span className="brand-divider" />{" "}
          <span className="workspace">Cloud workspace</span>
        </a>
        <span className="environment">
          <i /> Usage analytics
        </span>
        <span className="avatar" aria-label="Workspace avatar">
          O
        </span>
      </div>
    </header>
  );
}
