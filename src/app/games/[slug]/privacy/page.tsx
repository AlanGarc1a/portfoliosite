import DocumentPage, {
  documentMetadata,
  documentParams,
} from "@/components/games/DocumentPage";

// Only games whose own page is approved (content/policies). Anything else is a 404.
export const dynamicParams = false;
export const generateStaticParams = () => documentParams("privacy");

type Props = PageProps<"/games/[slug]/privacy">;

export const generateMetadata = async ({ params }: Props) =>
  documentMetadata((await params).slug, "privacy");

export default async function PolicyPage({ params }: Props) {
  return <DocumentPage slug={(await params).slug} kind="privacy" />;
}
