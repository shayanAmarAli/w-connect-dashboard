import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DocumentActions, DocumentInformation, DocumentSecure } from "@/components/client/documents";
import { DocumentViewer } from "@/components/dashboard/document-viewer";
import { FilePreview } from "@/components/dashboard/documents";
import { PageBanner } from "@/components/dashboard/ui";
import { ArrowBackIcon, DescriptionIcon } from "@/components/icons";
import { getDocumentUrl, getDocuments, getMatter } from "@/lib/api/matters";

export const metadata: Metadata = { title: "Document Details — WakeelConnect" };

// Document Details (screen 26; design-variants B10): the advocate layout, info and actions beside the file preview.
// /client/documents/<file id>?matter=<matter id>; a file that isn't on one of the user's matters as client is a 404.
export default async function ClientDocumentDetailsPage({ params, searchParams }: PageProps<"/client/documents/[id]">) {
  const [{ id }, { matter: matterId }] = await Promise.all([params, searchParams]);
  const detail = typeof matterId === "string" ? await getMatter(matterId) : null;
  if (detail?.myRole !== "client") notFound();
  const m = detail.matter;
  const d = (await getDocuments(m.id)).find((x) => x.id === id);
  if (!d) notFound();
  const link = await getDocumentUrl(m.id, d.id);

  return (
    <>
      <PageBanner
        crumb="Document Details"
        parents={[{ label: "Documents", href: "/client/documents" }]}
        icon={<DescriptionIcon size={38} />}
        title="Document Details"
        subtitle="View and manage your document information."
      />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <Link href="/client/documents" className="inline-flex items-center gap-2 self-start rounded-full border-[1.5px] border-line bg-white px-4 py-2 font-heading text-sm font-bold text-navy shadow-soft hover:border-brand">
          <ArrowBackIcon size={18} className="text-brand" /> Back to Documents
        </Link>
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[400px_1fr]">
          <div className="flex flex-col gap-5">
            <DocumentInformation d={d} matter={{ id: m.id, title: m.title, lawyerName: m.lawyerName }} />
            <DocumentActions d={d} matterId={m.id} />
            <DocumentSecure lawyerName={m.lawyerName} />
          </div>
          <DocumentViewer file={{ matterId: m.id, documentId: d.id }}>
            <FilePreview name={d.name} url={link?.url ?? null} />
          </DocumentViewer>
        </div>
      </div>
    </>
  );
}
