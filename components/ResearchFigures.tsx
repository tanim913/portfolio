import Link from "next/link";

// The paper's own figures: the four X-ray classes and the U-Net segmentation output (dimmed, never altered).
const XRAYS = [
  ["xray-normal", "Normal"],
  ["xray-pneumonia", "Pneumonia"],
  ["xray-covid", "COVID-19"],
  ["xray-covid-pneumonia", "COVID-19 pneumonia"],
];

export default function ResearchFigures() {
  return (
    <section className="figs" aria-labelledby="figs-h">
      <h2 id="figs-h">Figures from the paper</h2>
      <div className="patches">
        {XRAYS.map(([f, label]) => (
          <figure key={f} className="patch">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/img/${f}-299.webp`} alt={`Chest X-ray from the dataset, class: ${label}`} width={299} height={299} loading="lazy" />
            <figcaption>{label}</figcaption>
          </figure>
        ))}
      </div>
      <figure className="patch patch-wide">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/segmentation-1233.webp" alt="U-Net segmentation output: X-rays beside the network's predicted lung masks and infection maps" width={1233} height={440} loading="lazy" />
        <figcaption>U-Net segmentation output: original, network prediction and infection map</figcaption>
      </figure>
      <p className="figs-note">
        My degree and certificates are on <Link href="/beyond/education">Education and certificates</Link>.
      </p>
    </section>
  );
}
