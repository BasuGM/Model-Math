import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Experiment } from "@/components/experiment";
import { Quiz } from "@/components/quiz";
import { lessonHref, lessons } from "@/lib/lessons";

export const dynamicParams = false;

export function generateStaticParams() {
  return lessons.map(({ slug }) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const lesson = lessons.find((item) => item.slug === slug);
  return lesson ? { title: lesson.title, description: lesson.description } : {};
}

export default async function LessonPage({ params }: Props) {
  const { slug } = await params;
  const index = lessons.findIndex((lesson) => lesson.slug === slug);
  if (index < 0) notFound();

  const lesson = lessons[index];
  const previous = lessons[index - 1];
  const next = lessons[index + 1];

  return (
    <main id="main" className="wrap page lesson-page">
      <Link className="back-link" href="/learn/"><span aria-hidden="true">←</span> All lessons</Link>
      <div className="lesson-layout">
        <header className="lesson-intro">
          <p className="level-label">{lesson.level}</p>
          <h1>{lesson.title}</h1>
          <p>{lesson.intro}</p>
        </header>
        <Experiment slug={lesson.slug} />
        <div className="lesson-notes">
          <section className="ai-example">
            <h2>Where AI uses it</h2>
            <p>{lesson.example}</p>
          </section>
          <details className="math-details">
            <summary>Show the math</summary>
            <div className="math-body"><p className="formula mono">{lesson.formula}</p><p>{lesson.math}</p></div>
          </details>
        </div>
      </div>
      <Quiz key={lesson.slug} check={lesson.check} />
      <nav className="lesson-navigation" aria-label="Lesson navigation">
        {previous
          ? <Link href={lessonHref(previous.slug)}><small>← Previous</small>{previous.title}</Link>
          : <Link href="/learn/"><small>← Lessons</small>All lessons</Link>}
        {next
          ? <Link href={lessonHref(next.slug)}><small>Next →</small>{next.title}</Link>
          : <Link href="/playground/"><small>Next →</small>Try the playground</Link>}
      </nav>
    </main>
  );
}
