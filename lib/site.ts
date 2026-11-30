export const SITE = "https://azizullah-tanim.vercel.app"; // one place to change when a custom domain is added

// Search results cut descriptions near 160 characters: keep the first sentence if it fits, else cut at a word.
export function metaDescription(s: string, max = 160) {
  if (s.length <= max) return s;
  const first = s.split(/(?<=[.!?])\s/)[0];
  if (first.length <= max) return first;
  return s.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
}
