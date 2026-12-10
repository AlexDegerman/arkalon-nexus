export function SectionTitle({ children }: { children: string }) {
  return (
    <h2 className="mb-3 text-xs font-semibold tracking-wider text-text-secondary uppercase">
      {children}
    </h2>
  )
}
