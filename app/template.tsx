// Re-mounts on every navigation, so each page arrives with the same quiet rise (see .arrive in globals.css).
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="arrive">{children}</div>;
}
