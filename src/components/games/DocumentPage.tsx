import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DocumentText from "@/components/games/DocumentText";
import PageShell from "@/components/games/PageShell";
import SupportEmail from "@/components/games/SupportEmail";
import { findGame, games } from "@/data/games";
import { SITE_URL } from "@/data/site";
import { loadDocument } from "@/lib/documents";
import { PLATFORMS } from "@/lib/platforms";
import type { DocumentBlock, DocumentKind } from "@/types/games";

/** The games that have this page. Any other name is a 404: nothing stands in for it. */
export const documentParams = (kind: DocumentKind) =>
  games
    .filter((g) => loadDocument(g, kind) !== null)
    .map(({ slug }) => ({ slug }));

export function documentMetadata(slug: string, kind: DocumentKind): Metadata {
  const game = findGame(slug);
  const doc = game && loadDocument(game, kind);
  if (!game || !doc) return {};
  return {
    title: doc.title,
    description:
      kind === "privacy"
        ? `What information ${game.title} handles, who receives it and why.`
        : `How to change your ad choices, erase your progress and ask about your information in ${game.title}.`,
    alternates: { canonical: `${SITE_URL}/games/${game.slug}/${kind}` },
    ...(doc.status === "approved" ? {} : { robots: { index: false } }),
  };
}

const longDate = (day: string | null) =>
  day
    ? new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", {
        dateStyle: "long",
        timeZone: "UTC",
      })
    : "set on approval";

const Block = ({ block }: { block: DocumentBlock }) => {
  switch (block.type) {
    case "p":
      return (
        <p className="mb-4">
          <DocumentText text={block.text} />
        </p>
      );
    case "warning":
      return (
        <p className="mb-4 border-l-4 border-gold bg-cream px-4 py-3 text-navy font-semibold">
          <DocumentText text={block.text} />
        </p>
      );
    case "email":
      return (
        <div className="mb-4">
          <SupportEmail />
        </div>
      );
    case "list":
    case "steps": {
      const List = block.type === "list" ? "ul" : "ol";
      return (
        <List
          className={`${block.type === "list" ? "list-disc" : "list-decimal"} pl-6 mb-4 flex flex-col gap-2`}
        >
          {block.items.map((t) => (
            <li key={t}>
              <DocumentText text={t} />
            </li>
          ))}
        </List>
      );
    }
  }
};

type DocumentPageProps = { slug: string; kind: DocumentKind };

const DocumentPage = ({ slug, kind }: DocumentPageProps) => {
  const game = findGame(slug);
  const doc = game && loadDocument(game, kind);
  if (!game || !doc) notFound();
  return (
    <PageShell back={{ href: `/games/${game.slug}`, label: game.shortTitle }}>
      <article
        data-document-version={doc.version}
        className="mt-6 bg-white border border-light-blue rounded-md px-5 py-8 sm:px-10 sm:py-10 text-ink text-base leading-relaxed print:border-0 print:p-0"
      >
        {doc.status !== "approved" && (
          <p
            role="note"
            className="mb-6 border-2 border-red-700 text-red-700 font-semibold rounded-sm px-4 py-3"
          >
            Draft for review on this computer only. Not published.
          </p>
        )}
        <h1 className="font-serif text-navy text-3xl font-bold leading-tight">
          {doc.title}
        </h1>
        <dl className="mt-4 mb-8 text-sm text-muted-gray grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
          <dt>Covers</dt>
          <dd>
            {doc.scope
              .map((s) => `${PLATFORMS[s.platform].name} app, ${s.versions}`)
              .join("; ")}
          </dd>
          <dt>Effective</dt>
          <dd>{longDate(doc.effectiveDate)}</dd>
          <dt>Last revised</dt>
          <dd>{longDate(doc.revisedDate)}</dd>
          <dt>Version</dt>
          <dd>{doc.version}</dd>
        </dl>
        {doc.intro.map((t) => (
          <p key={t} className="mb-4">
            <DocumentText text={t} />
          </p>
        ))}
        {doc.sections.map((s) => (
          <section key={s.id} aria-labelledby={s.id} className="mt-8">
            <h2
              id={s.id}
              className="scroll-mt-24 text-navy text-xl font-semibold mb-3 break-after-avoid"
            >
              {s.heading}
            </h2>
            {s.blocks.map((b, i) => (
              <Block key={i} block={b} />
            ))}
          </section>
        ))}
      </article>
    </PageShell>
  );
};

export default DocumentPage;
