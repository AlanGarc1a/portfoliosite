import Link from "next/link";
import { LINK } from "@/lib/document-rules";

const style = "text-blue underline underline-offset-2 break-words";

/** Text with its [label](address) links. Everything else is shown as written. */
const DocumentText = ({ text }: { text: string }) => {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(LINK)) {
    parts.push(text.slice(last, m.index));
    const [, label, href] = m;
    parts.push(
      href.startsWith("/") ? (
        <Link key={m.index} href={href} className={style}>
          {label}
        </Link>
      ) : (
        <a key={m.index} href={href} className={style}>
          {label}
        </a>
      ),
    );
    last = m.index + m[0].length;
  }
  parts.push(text.slice(last));
  return <>{parts}</>;
};

export default DocumentText;
