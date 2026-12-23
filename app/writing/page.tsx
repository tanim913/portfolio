import type { Metadata } from "next";
import DevNotes from "@/components/DevNotes";

export const metadata: Metadata = {
  title: "Dev notes · K. M. Azizullah Tanim",
  description: "Notes from real work: the problems I met building Odoo client systems and my own apps, and how I solved them.",
};

export default function Page() {
  return <DevNotes page={1} />;
}
