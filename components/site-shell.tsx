import Link from "next/link";

export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="ModelMath home">
      <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
      <span>ModelMath</span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Brand />
        <nav aria-label="Main navigation">
          <Link href="/learn/">Lessons</Link>
          <Link href="/playground/">Playground <span aria-hidden="true">↗</span></Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <Brand />
        <p>Explore the math behind AI.</p>
        <Link href="/learn/">All lessons <span aria-hidden="true">↗</span></Link>
      </div>
    </footer>
  );
}
