import DocumentPage, {
  documentMetadata,
  documentParams,
} from "@/components/games/DocumentPage";

// Only games whose own page is approved (content/policies). Anything else is a 404.
export const dynamicParams = false;
export const generateStaticParams = () => documentParams("privacy-choices");

type Props = PageProps<"/games/[slug]/privacy-choices">;

export const generateMetadata = async ({ params }: Props) =>
  documentMetadata((await params).slug, "privacy-choices");

export default async function ChoicesPage({ params }: Props) {
  return <DocumentPage slug={(await params).slug} kind="privacy-choices" />;
}
