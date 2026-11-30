import type { Metadata } from "next";
import Admin from "@/components/Admin";

export const metadata: Metadata = { title: "Dashboard · K. M. Azizullah Tanim", robots: { index: false, follow: false } };

export default function AdminPage() {
  return (
    <article className="dossier wrap">
      <header className="post-head">
        <h1>Dashboard</h1>
        <p className="lede">Messages, guestbook signals, the footer line and page views.</p>
      </header>
      <Admin />
    </article>
  );
}
