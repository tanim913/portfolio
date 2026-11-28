import type { Metadata } from "next";
import GalaxyHead from "@/components/GalaxyHead";
import Emblem from "@/components/Emblem";
import { TREADER, getBooks } from "@/lib/treader";

export const metadata: Metadata = { title: "Hobby: writing · K. M. Azizullah Tanim" };
export const revalidate = 21600; // keep in step with REVALIDATE in lib/treader

export default async function Hobby() {
  const { books, live } = await getBooks();
  return (
    <div className="galaxy-page">
      <GalaxyHead id="hobby" lede="I write as a hobby. My books are on treader, the reading site I built, where anyone can read them." />
      <div className="wrap">
        <ul className="shelf">
          {books.map((b) => (
            <li key={b.slug}>
              <a className="shelf-book" href={`${TREADER}/b/${b.slug}`} target="_blank" rel="noopener noreferrer">
                <span className="book-cover" aria-hidden="true"><span className="book-spine">{b.title}</span><Emblem name="quill" size={56} /></span>
                <span className="shelf-title">{b.title}</span>
                <span className="door-go">Read on treader <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M3 8H13M9 4L13 8L9 12" /></svg></span>
              </a>
            </li>
          ))}
        </ul>
        <p className="note meta">
          {live ? "Listed live from my treader profile" : "Showing the last saved list; treader could not be reached"} · new books appear here on their own.{" "}
          <a href={`${TREADER}/@tanim913`} target="_blank" rel="noopener noreferrer">My writer profile</a>
        </p>
      </div>
    </div>
  );
}
