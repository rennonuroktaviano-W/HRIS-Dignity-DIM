import { Icon } from "@/components/ui/icon";
import { buttons, panel } from "@/components/ui/styles";
import type { documentsOf } from "@/lib/server/documents";
import { REQUIRED_DOCUMENTS, type RequiredDocument } from "@/types/services";
import { fileSize, longDate } from "@/utils/format";

type EmployeeDocument = Awaited<ReturnType<typeof documentsOf>>[number];

/** Dokumen yang diunggah karyawan. HR hanya bisa membuka dan mengunduhnya. */
export function DocumentList({ documents }: { documents: EmployeeDocument[] }) {
  const required = Object.entries(REQUIRED_DOCUMENTS) as [
    RequiredDocument,
    string,
  ][];
  return (
    <section id="dokumen" className={`${panel} scroll-mt-5`}>
      <h2 className="font-display text-[21px] leading-7 font-bold">Dokumen</h2>
      <p className="mt-0.5 mb-3.5 text-[15px] text-muted">
        Diunggah karyawan dari aplikasi.
      </p>
      <ul className="grid gap-2">
        {required.map(([type, label]) => (
          <DocumentRow
            key={type}
            label={label}
            document={documents.find((document) => document.type === type)}
          />
        ))}
        {documents
          .filter((document) => document.type === "other")
          .map((document) => (
            <DocumentRow
              key={document.id}
              label={document.title ?? "Dokumen"}
              document={document}
            />
          ))}
      </ul>
    </section>
  );
}

function DocumentRow({
  label,
  document,
}: {
  label: string;
  document?: EmployeeDocument;
}) {
  return (
    <li className="flex min-h-18 flex-wrap items-center gap-3 rounded-2xl bg-field p-3">
      <span
        className={`grid size-12 shrink-0 place-items-center rounded-2xl ${document ? "bg-success-soft text-success" : "bg-tint text-muted"}`}
      >
        <Icon name={document ? "check" : "document"} />
      </span>
      <div className="min-w-0 flex-1 basis-40">
        <b className="block text-[15px] wrap-break-word">{label}</b>
        <span className="text-[13px] text-muted">
          {document
            ? `${document.isPdf ? "PDF" : "Foto"} ${fileSize(document.size)}, ${longDate(document.addedAt.slice(0, 10))}`
            : "Belum diunggah"}
        </span>
      </div>
      {document && (
        <div className="flex gap-2">
          <a
            href={`/layanan/dokumen/${document.id}`}
            target="_blank"
            rel="noreferrer"
            aria-label={`Buka ${label}`}
            className={buttons.soft}
          >
            Buka
          </a>
          <a
            href={`/layanan/dokumen/${document.id}?unduh`}
            download
            aria-label={`Unduh ${label}`}
            className={buttons.soft}
          >
            <Icon name="download" size={20} />
            Unduh
          </a>
        </div>
      )}
    </li>
  );
}
