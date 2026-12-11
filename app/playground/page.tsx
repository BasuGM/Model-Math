import type { Metadata } from "next";
import { PredictionLab } from "@/components/prediction";

export const metadata: Metadata = { title: "Playground" };

export default function Playground() {
  return (
    <main id="main" className="wrap page playground-page">
      <header className="page-heading">
        <h1>Next-word playground</h1>
        <p>Choose a prefix, adjust the scores, and train a tiny model on one example.</p>
      </header>
      <PredictionLab mode="playground" />
    </main>
  );
}
