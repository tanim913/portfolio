import Link from "next/link";
import { person } from "@/app/content";
import { CV } from "@/app/registry";

export default function Foot() {
  return (
    <footer className="foot wrap">
      <p>Built in Dhaka, 23.81° N 90.41° E. 2026.</p>
      <p className="foot-links">
        <a href={`mailto:${person.email}`}>{person.email}</a>
        <a href={person.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a href={person.github} target="_blank" rel="noopener noreferrer">GitHub</a>
        <Link href="/beyond/education">Certificates</Link>
        <a href={CV} download>CV (PDF)</a>
      </p>
    </footer>
  );
}
