import Link from "next/link";
import { PredictionLab } from "@/components/prediction";
import { lessonHref } from "@/lib/lessons";

const featured = [
  {
    title: "Measure a prediction",
    text: "See how one correct answer moves a spam filter’s accuracy.",
    level: "Easy",
    href: lessonHref("percentages"),
  },
  {
    title: "Turn scores into chances",
    text: "Adjust three scores and watch softmax redistribute probability.",
    level: "Intermediate",
    href: lessonHref("softmax"),
  },
  {
    title: "Take a training step",
    text: "Move a weight down a loss curve and see what happens when a step goes too far.",
    level: "Intermediate",
    href: lessonHref("gradient-descent"),
  },
];

export default function Home() {
  return (
    <main id="main">
      <section className="home-hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="eyebrow"><span aria-hidden="true" />Interactive AI math</p>
            <h1>See how AI<br className="hero-break" /> learns</h1>
            <p className="hero-description">Explore the math behind AI through 12 hands-on lessons. Start by changing what a tiny model predicts next.</p>
            <div className="hero-actions">
              <Link className="button button-primary" href="/learn/">Explore the lessons <span aria-hidden="true">→</span></Link>
              <Link className="text-link" href="/playground/">Open playground <span aria-hidden="true">↗</span></Link>
            </div>
          </div>
          <PredictionLab mode="demo" />
        </div>
      </section>
      <section className="home-lessons wrap" aria-labelledby="featured-heading">
        <div className="section-heading">
          <h2 id="featured-heading">From predictions to training</h2>
          <Link className="text-link" href="/learn/">All 12 lessons <span aria-hidden="true">→</span></Link>
        </div>
        <ul className="featured-grid">
          {featured.map(({ title, text, level, href }) => (
            <li key={href}>
              <Link className="featured-card" href={href}>
                <span className="level-label">{level}</span>
                <h3>{title} <span aria-hidden="true">↗</span></h3>
                <p>{text}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
