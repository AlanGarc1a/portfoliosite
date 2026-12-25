import type { Metadata } from "next";
import GameLinks from "@/components/games/GameLinks";
import PageShell from "@/components/games/PageShell";
import SupportEmail from "@/components/games/SupportEmail";
import { games } from "@/data/games";
import { mailto, SITE_URL } from "@/data/site";
import { PLATFORMS, publicPlatforms } from "@/lib/platforms";

const names = games.map((g) => g.shortTitle).join(", ");

export const metadata: Metadata = {
  title: `${names} support | Alan Garcia`,
  description: `Contact Alan Garcia about ${names}: help with playing, lost progress, ads, privacy, bugs and suggestions.`,
  alternates: { canonical: `${SITE_URL}/games/support` },
};

const systems = [
  ...new Set(
    games.flatMap((g) =>
      publicPlatforms(g).map((p) => PLATFORMS[p.id].version),
    ),
  ),
];
const TEMPLATE = `Device:
${systems.join(" / ")}:
Game version:

Steps to reproduce:
1.
2.
3.

What I expected:

What happened:`;

const link = "inline-block py-1.5 text-blue underline underline-offset-4";
const heading = "text-navy text-xl font-semibold";

export default function SupportPage() {
  return (
    <PageShell back={{ href: "/games", label: "All games" }}>
      <div className="mt-6 flex flex-col gap-10 text-muted-gray text-base leading-relaxed">
        <div className="flex flex-col gap-4">
          <h1 className="font-serif text-navy text-4xl font-bold">
            Game support
          </h1>
          <p className="max-w-2xl">
            {games.map((g) => g.title).join(", ")}, by Alan Garcia. Write to
            Alan about a problem, a privacy question or an idea. If the links
            below don’t open a mail program, copy this address into the one you
            use:
          </p>
          <SupportEmail />
        </div>

        {games.map((g) => (
          <section
            key={g.slug}
            aria-labelledby={g.slug}
            className="flex flex-col gap-5"
          >
            <h2 id={g.slug} className={heading}>
              {g.title}
            </h2>
            <ul className="flex flex-wrap gap-x-8" role="list">
              <li>
                <a href={mailto(`${g.shortTitle} support`)} className={link}>
                  Email {g.shortTitle} support
                </a>
              </li>
              <li>
                <a
                  href={mailto(`${g.shortTitle} privacy inquiry`)}
                  className={link}
                >
                  Ask a privacy question
                </a>
              </li>
            </ul>
            {g.help.map((h) => (
              <div key={h.topic} className="max-w-2xl">
                <h3 className="text-navy font-semibold mb-1">{h.topic}</h3>
                <p>{h.text}</p>
              </div>
            ))}
            <div className="max-w-2xl">
              <h3 className="text-navy font-semibold mb-1">Privacy</h3>
              <p>
                You can ask what information Alan holds about you, or ask for it
                to be corrected or deleted, at the address above.
              </p>
              <GameLinks game={g} />
            </div>
          </section>
        ))}

        <section aria-labelledby="report" className="flex flex-col gap-3">
          <h2 id="report" className={heading}>
            Reporting a bug
          </h2>
          <p className="max-w-2xl">
            These details help find the problem. Copy them into your message and
            fill in what you can.
          </p>
          <pre className="select-all whitespace-pre-wrap font-mono text-sm text-ink bg-white border border-light-blue rounded-md px-4 py-4 max-w-2xl">
            {TEMPLATE}
          </pre>
          <p className="max-w-2xl">
            Before you attach a screenshot, cover anything personal in it, such
            as names, messages and notifications. Never send passwords,
            advertising IDs, or bank or card details. Support will not ask for
            them.
          </p>
        </section>
      </div>
    </PageShell>
  );
}
