import type { Metadata } from "next";
import Link from "next/link";
import { lessonHref, lessons, levels } from "@/lib/lessons";

export const metadata: Metadata = { title: "Lessons" };

export default function Learn() {
  return (
    <main id="main" className="wrap page index-page">
      <header className="page-heading">
        <h1>Lessons</h1>
        <p>Start with the numbers models use, then work up to the math of training.</p>
      </header>
      <div className="lesson-groups">
        {levels.map((level) => (
          <section key={level} aria-labelledby={`group-${level}`}>
            <h2 id={`group-${level}`}>{level}</h2>
            <ul className="lesson-list">
              {lessons.filter((lesson) => lesson.level === level).map(({ title, slug, description }) => (
                <li key={slug}>
                  <Link href={lessonHref(slug)}>
                    <div><h3>{title}</h3><p>{description}</p></div>
                    <span aria-hidden="true">↗</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
