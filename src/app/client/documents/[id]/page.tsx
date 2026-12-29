import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CLIENT_DOCUMENTS, findClientDocument } from "@/components/client/client-data";
import { ClientDocumentPage, DocumentActions, DocumentInformation, DocumentSecure } from "@/components/client/documents";
import { DocumentViewer } from "@/components/dashboard/document-viewer";
import { PageBanner } from "@/components/dashboard/ui";
import { ArrowBackIcon, DescriptionIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Document Details — WakeelConnect" };

// Every sample document gets a prerendered page; other ids are a 404.
export function generateStaticParams() {
  return CLIENT_DOCUMENTS.map((d) => ({ id: d.id }));
}

// Document Details (screen 26; design-variants B10): the advocate layout, info and actions beside a large preview.
export default async function ClientDocumentDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const d = findClientDocument((await params).id);
  if (!d) notFound();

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
            <DocumentInformation d={d} />
            <DocumentActions d={d} />
            <DocumentSecure d={d} />
          </div>
          <DocumentViewer>
            <ClientDocumentPage d={d} />
          </DocumentViewer>
        </div>
      </div>
    </>
  );
}
