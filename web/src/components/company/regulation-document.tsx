import { CompanyLogo } from "@/components/company/company-logo";
import type { Regulation } from "@/types/admin";
import { longDate, roman } from "@/utils/format";

/** Awalan ayat atau butir, misalnya "(1)", "2.", atau "a.". */
const CLAUSE = /^(\(\d{1,2}\)|\d{1,2}[.)]|[a-z][.)])\s+(.+)$/;

/** Peraturan dalam bentuk dokumen resmi: kop, bab, lalu pasal. */
export function RegulationDocument({
  regulation,
  company,
  logo,
}: {
  regulation: Regulation;
  company: string;
  logo: string | null;
}) {
  return (
    <article className="rounded-[28px] border border-line px-5 py-8 sm:px-12 sm:py-12">
      <header className="mx-auto grid max-w-160 justify-items-center gap-1.5 border-b-4 border-double border-content pb-7 text-center">
        <CompanyLogo
          src={logo}
          name={company}
          className="mb-2 size-16 rounded-2xl"
        />
        <p className="font-bold">{company}</p>
        <h2 className="font-display text-[28px] leading-9 font-bold text-balance wrap-break-word">
          {regulation.title}
        </h2>
        {regulation.number && <p>Nomor {regulation.number}</p>}
        {regulation.effectiveOn && (
          <p className="text-[15px] text-muted">
            Berlaku mulai {longDate(regulation.effectiveOn)}
          </p>
        )}
      </header>
      <div className="mx-auto max-w-160">
        {regulation.chapters.length === 0 && (
          <p className="pt-9 text-center text-muted">
            Isi lengkapnya ada di file PDF.
          </p>
        )}
        {regulation.chapters.map((chapter, index) => (
          <section
            key={index}
            id={`bab-${index + 1}`}
            className="scroll-mt-6 pt-9"
          >
            <h3 className="text-center font-display text-xl leading-7 font-bold wrap-break-word">
              <span className="block text-primary">Bab {roman(index + 1)}</span>
              {chapter.title}
            </h3>
            {chapter.articles.map((article) => (
              <section key={article.number} className="pt-6">
                <h4 className="mb-2 text-center font-bold wrap-break-word">
                  <span className="block">Pasal {article.number}</span>
                  {article.title}
                </h4>
                <ArticleBody text={article.body} />
              </section>
            ))}
          </section>
        ))}
      </div>
    </article>
  );
}

function ArticleBody({ text }: { text: string }) {
  return (
    <div className="grid gap-2 text-[16px] leading-7">
      {text
        .split("\n")
        .filter((line) => line.trim())
        .map((line, index) => {
          const clause = CLAUSE.exec(line.trim());
          return clause ? (
            <p key={index} className="flex gap-3">
              <span className="min-w-7 shrink-0 font-semibold">{clause[1]}</span>
              <span className="min-w-0 wrap-break-word">{clause[2]}</span>
            </p>
          ) : (
            <p key={index} className="wrap-break-word">
              {line}
            </p>
          );
        })}
    </div>
  );
}
