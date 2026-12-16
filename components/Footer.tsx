import Link from "next/link";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore" },
  { href: "/classification", label: "Classification" },
  { href: "/map", label: "Routes" },
  { href: "/methodology", label: "Methodology" },
  { href: "/about", label: "About" },
];

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-border-strong">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-10 sm:flex-row sm:items-start sm:justify-between sm:px-8">
        <div className="max-w-md">
          <p className="font-serif-display text-lg font-semibold text-ink">
            hindsight
          </p>
          <p className="mt-2 text-sm leading-relaxed text-ink-faint">
            Each case shows its own research status and sources. See the{" "}
            <Link
              href="/methodology"
              className="focus-ring rounded-sm text-ink-muted underline decoration-border-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
            >
              methodology
            </Link>{" "}
            to learn how cases are built, and{" "}
            <Link
              href="/methodology#contribute"
              className="focus-ring rounded-sm text-ink-muted underline decoration-border-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
            >
              how to suggest a correction or a source
            </Link>
            .
          </p>
        </div>

        <nav
          aria-label="Footer"
          className="flex flex-wrap text-sm gap-x-6 gap-y-2 text-ink-faint sm:flex-col sm:gap-y-2.5 sm:text-right"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="focus-ring rounded-sm transition-colors hover:text-accent"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
