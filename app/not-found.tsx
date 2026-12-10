import Link from 'next/link'
import { Header } from '@/components/layout/Header'

export default function NotFound() {
  return (
    <>
      <Header updatedAt={null} />
      <main className="mx-auto flex w-full max-w-6xl flex-col items-start gap-3 px-4 pb-24">
        <h1 className="text-xl font-semibold">Page not found</h1>
        <p className="text-sm text-text-secondary">
          There is no app or page at this address.
        </p>
        <Link
          href="/"
          className="rounded-md border border-border-default bg-bg-elevated px-3 py-1.5 text-xs transition-colors hover:border-border-accent"
        >
          Back to overview
        </Link>
      </main>
    </>
  )
}
