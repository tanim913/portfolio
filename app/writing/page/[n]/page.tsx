import type { Metadata } from "next";
import DevNotes, { pageCount } from "@/components/DevNotes";

// Page 1 lives at /writing; any other number is a 404.
export const dynamicParams = false;
export function generateStaticParams() {
  return Array.from({ length: pageCount() - 1 }, (_, i) => ({ n: String(i + 2) }));
}
export async function generateMetadata({ params }: PageProps<"/writing/page/[n]">): Promise<Metadata> {
  const { n } = await params;
  return {
    title: `Dev notes, page ${n} · K. M. Azizullah Tanim`,
    description: `Older notes from real work on Odoo client systems and my own apps, page ${n}.`,
  };
}

export default async function Page({ params }: PageProps<"/writing/page/[n]">) {
  const { n } = await params;
  return <DevNotes page={Number(n)} />;
}
