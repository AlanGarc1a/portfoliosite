import Link from "next/link";
import Footer from "@/components/footer";
import Navbar from "@/components/navbar";

type PageShellProps = {
  back: { href: string; label: string };
  children: React.ReactNode;
};

/** The frame of every page under /games: the site's own bar and footer, and a way back. */
const PageShell = ({ back, children }: PageShellProps) => (
  <>
    <div className="print:hidden sticky top-0 z-50">
      <Navbar />
    </div>
    <main className="flex-1 bg-cream print:bg-white">
      <div className="max-w-4xl mx-auto px-6 sm:px-8 py-12 print:p-0">
        <Link
          href={back.href}
          className="print:hidden inline-block py-2 font-mono text-xs text-blue underline-offset-4 hover:underline"
        >
          ← {back.label}
        </Link>
        {children}
      </div>
    </main>
    <div className="print:hidden">
      <Footer />
    </div>
  </>
);

export default PageShell;
