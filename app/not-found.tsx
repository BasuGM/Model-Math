import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="wrap page page-heading">
      <h1>Page not found</h1>
      <p><Link className="text-link" href="/learn/">Browse the lessons <span aria-hidden="true">→</span></Link></p>
    </main>
  );
}
