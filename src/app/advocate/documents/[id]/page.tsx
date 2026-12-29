import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocumentViewer } from "@/components/dashboard/document-viewer";
import { DocumentActions, DocumentInformation, DocumentNotes, DocumentPage, RelatedFiles } from "@/components/dashboard/documents";
import { DOCUMENTS, findDocument } from "@/components/dashboard/sample-data";
import { PageBanner } from "@/components/dashboard/ui";
import { FolderIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Document Details — WakeelConnect" };

// Every sample document gets a prerendered page; other ids are a 404.
export function generateStaticParams() {
  return DOCUMENTS.map((d) => ({ id: d.id }));
}

// Document Details (screen 43; design-variants B10): info and actions beside a large preview, related files and notes below.
export default async function DocumentDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const d = findDocument((await params).id);
  if (!d) notFound();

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
            <DocumentInformation d={d} />
            <DocumentActions d={d} />
          </div>
          <DocumentViewer>
            <DocumentPage d={d} />
          </DocumentViewer>
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <RelatedFiles d={d} />
          <DocumentNotes />
        </div>
      </div>
    </>
  );
}
