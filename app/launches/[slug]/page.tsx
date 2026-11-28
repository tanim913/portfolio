import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Dossier from "@/components/Dossier";
import { inGalaxy } from "@/app/registry";

const list = inGalaxy("personal").filter((e) => e.file && !e.href);
export const dynamicParams = false;
export function generateStaticParams() {
  return list.map((e) => ({ slug: e.slug }));
}
export async function generateMetadata({ params }: PageProps<"/launches/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const e = list.find((x) => x.slug === slug);
  return { title: e ? `${e.title} · K. M. Azizullah Tanim` : "Not found", description: e?.short };
}
export default async function Page({ params }: PageProps<"/launches/[slug]">) {
  const { slug } = await params;
  const e = list.find((x) => x.slug === slug);
  if (!e) notFound();
  return <Dossier entry={e} />;
}
