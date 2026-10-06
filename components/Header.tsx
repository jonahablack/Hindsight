import Link from "next/link";

const navLinks = [
  { href: "/explore", label: "Explore" },
  { href: "/map", label: "Routes" },
  { href: "/methodology", label: "Methodology" },
  { href: "/about", label: "About" },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border-strong bg-paper/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-wrap items-baseline justify-between gap-x-8 gap-y-2 px-5 py-4 sm:px-8">
        <Link
          href="/"
          className="focus-ring group flex items-baseline gap-2.5 rounded-sm"
        >
          <span className="font-serif-display text-xl font-semibold tracking-tight text-ink">
            hindsight
          </span>
          <span
            aria-hidden
            className="label-caps hidden text-ink-faint transition-colors group-hover:text-accent sm:inline"
          >
            an archive
          </span>
        </Link>
        <nav
          aria-label="Primary"
          className="label-caps flex flex-wrap items-center gap-x-6 gap-y-1"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="focus-ring rounded-sm border-b border-transparent pb-0.5 text-ink-muted transition-colors hover:border-accent hover:text-accent"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
