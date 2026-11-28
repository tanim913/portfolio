import type { Metadata } from "next";
import Link from "next/link";
import Emblem from "@/components/Emblem";
import { education } from "@/app/content";

export const metadata: Metadata = { title: "Education and certificates · K. M. Azizullah Tanim" };

export default function Education() {
  return (
    <article className="dossier wrap">
      <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/beyond">Other work</Link><span>/</span><span aria-current="page">Education and certificates</span></nav>
      <header className="dossier-head">
        <span className="dossier-emblem" aria-hidden="true"><Emblem name="cap" size={88} /></span>
        <div>
          <h1>Education and certificates</h1>
          <p className="meta">AUST · 2017–2022</p>
          <p className="lede">B.Sc. in Computer Science and Engineering at Ahsanullah University of Science and Technology, with my thesis published as a Springer chapter.</p>
        </div>
      </header>
      <div className="prose prose-wide">
        <h2 id="degrees">Degrees and results</h2>
        <dl className="edu">
          {education.map((e) => (
            <div key={e.what}><dt>{e.what}<span>{e.where}</span></dt><dd><span>{e.grade}</span><span>{e.when}</span></dd></div>
          ))}
        </dl>
        <h2 id="certificates">Certificates</h2>
        <p>Personal numbers, the QR code, my parents&apos; names and the signatures are blurred. Hover to see colour; click to open full size.</p>
        <div className="certs">
          <figure className="patch cert">
            <a href="/img/cert-degree-1400.webp" target="_blank" rel="noopener">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/img/cert-degree-720.webp" alt="B.Sc. degree certificate from Ahsanullah University of Science and Technology, awarded 6 July 2022, with personal numbers blurred" width={720} height={513} loading="lazy" />
            </a>
            <figcaption>B.Sc. in Computer Science and Engineering, AUST, awarded 6 July 2022</figcaption>
          </figure>
          <figure className="patch cert">
            <a href="/img/cert-ict-1400.webp" target="_blank" rel="noopener">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/img/cert-ict-720.webp" alt="ICT Division certificate of competence for a 200-hour mobile app developer course, May to November 2018, with personal details blurred" width={720} height={508} loading="lazy" />
            </a>
            <figcaption>ICT Division, Bangladesh: 200-hour mobile app developer (iOS) course, 2018</figcaption>
          </figure>
        </div>
        <p>Also: CodeWar18, an intra-university tech contest at AUST, 2018.</p>
      </div>
    </article>
  );
}
