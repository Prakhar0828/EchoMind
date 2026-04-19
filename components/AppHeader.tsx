import Link from "next/link";

export function AppHeader() {
  return (
    <header className="fixed top-0 z-50 w-full border-b border-outline-variant/10 bg-background/60 backdrop-blur-2xl shadow-[0px_10px_30px_rgba(0,240,255,0.03)]">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4 md:px-10">
        <Link href="/" className="group flex items-center gap-2">
          <span className="font-headline text-xl font-bold tracking-tight text-gradient-primary">
            EchoMind
          </span>
          <span className="hidden rounded-full bg-surface-container-high px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-secondary-fixed-dim outline outline-1 outline-outline-variant/15 sm:inline">
            Voice
          </span>
        </Link>
        <nav className="flex items-center gap-6 text-sm text-on-surface-variant">
          <Link
            href="/"
            className="transition-colors hover:text-primary-container"
          >
            Record
          </Link>
          <Link
            href="/#library"
            className="transition-colors hover:text-primary-container"
          >
            Library
          </Link>
        </nav>
      </div>
    </header>
  );
}
