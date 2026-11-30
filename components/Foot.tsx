import Link from "next/link";
import { person } from "@/app/content";
import { CV } from "@/app/registry";
import { siteText } from "@/lib/supa";

export default async function Foot() {
  const now = await siteText("now"); // edited in the Supabase table editor (site_content, key "now")
  return (
    <footer className="foot wrap">
      <div className="foot-now">
        {now && <p><span className="foot-k">Now</span> {now}</p>}
        <p>Built in Dhaka, 23.81° N 90.41° E. 2026.</p>
      </div>
      <p className="foot-links">
        <a href={`mailto:${person.email}`}>{person.email}</a>
        <a href={person.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a href={person.github} target="_blank" rel="noopener noreferrer">GitHub</a>
        <Link href="/writing">Dev notes</Link>
        <Link href="/contact">Contact</Link>
        <Link href="/beyond/education">Certificates</Link>
        <a href={CV} download>CV (PDF)</a>
      </p>
    </footer>
  );
}
