import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocumentViewer } from "@/components/dashboard/document-viewer";
import { DocumentActions, DocumentInformation, DocumentNotes, FilePreview, RelatedFiles } from "@/components/dashboard/documents";
import { PageBanner } from "@/components/dashboard/ui";
import { FolderIcon } from "@/components/icons";
import { getDocumentUrl, getDocuments, getMatter } from "@/lib/api/matters";

export const metadata: Metadata = { title: "Document Details — WakeelConnect" };

// Document Details (screen 43; design-variants B10): info and actions beside a large preview, related files and notes
// below. /advocate/documents/<file id>?matter=<matter id>; a file that isn't on one of the advocate's cases is a 404.
export default async function DocumentDetailsPage({ params, searchParams }: PageProps<"/advocate/documents/[id]">) {
  const [{ id }, { matter: matterId }] = await Promise.all([params, searchParams]);
  const detail = typeof matterId === "string" ? await getMatter(matterId) : null;
  if (detail?.myRole !== "lawyer") notFound();
  const m = detail.matter;
  const docs = await getDocuments(m.id);
  const d = docs.find((x) => x.id === id);
  if (!d) notFound();
  const link = await getDocumentUrl(m.id, d.id);

  return (
    <>
      <PageBanner
        crumb="Document Details"
        parents={[{ label: "Documents", href: "/advocate/documents" }]}
        icon={<FolderIcon size={38} />}
        title="Document Details"
        subtitle="View, preview and manage your case document."
      />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[400px_1fr]">
          <div className="flex flex-col gap-5">
            <DocumentInformation d={d} matter={{ id: m.id, title: m.title }} />
            <DocumentActions d={d} matterId={m.id} />
          </div>
          <DocumentViewer file={{ matterId: m.id, documentId: d.id }}>
            <FilePreview name={d.name} url={link?.url ?? null} />
          </DocumentViewer>
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <RelatedFiles d={d} docs={docs} matterId={m.id} />
          <DocumentNotes />
        </div>
      </div>
    </>
  );
}
