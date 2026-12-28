import Link from "next/link";

const navLinks = [
  { href: "/explore", label: "Explore" },
  { href: "/classification", label: "Classification" },
  { href: "/map", label: "Routes" },
  { href: "/methodology", label: "Methodology" },
  { href: "/research", label: "Research" },
  { href: "/about", label: "About" },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border-strong bg-paper">
      <div className="mx-auto flex max-w-6xl flex-wrap items-baseline justify-between gap-x-8 gap-y-2 px-5 py-4 sm:px-8">
        <Link
          href="/"
          className="focus-ring rounded-sm"
        >
          <span className="font-serif-display text-2xl font-semibold text-ink">
            hindsight
          </span>
        </Link>
        <nav
          aria-label="Primary"
          className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="focus-ring rounded-sm text-ink-muted hover:text-accent hover:underline underline-offset-4"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
