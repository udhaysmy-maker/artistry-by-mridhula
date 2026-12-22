import Link from "next/link";

interface Props {
  page: number;
  totalPages: number;
  total: number;
  pageSize: number;
  basePath: string;
  /** Current filters as a query string, without `page`. */
  query: string;
}

export function Pagination({ page, totalPages, total, pageSize, basePath, query }: Props) {
  if (total === 0) return null;
  const href = (p: number) => {
    const u = new URLSearchParams(query);
    if (p > 1) u.set("page", String(p));
    const s = u.toString();
    return s ? `${basePath}?${s}` : basePath;
  };
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const link =
    "rounded-lg border border-border px-3 py-1.5 text-sm font-medium hover:bg-secondary";
  const off =
    "rounded-lg border border-border px-3 py-1.5 text-sm text-muted-foreground opacity-50";

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground"
    >
      <span>
        Showing {from}–{to} of {total}
      </span>
      <div className="flex items-center gap-2">
        {page > 1 ? (
          <Link href={href(page - 1)} className={link}>
            &larr; Previous
          </Link>
        ) : (
          <span className={off}>&larr; Previous</span>
        )}
        <span>
          Page {page} of {totalPages}
        </span>
        {page < totalPages ? (
          <Link href={href(page + 1)} className={link}>
            Next &rarr;
          </Link>
        ) : (
          <span className={off}>Next &rarr;</span>
        )}
      </div>
    </nav>
  );
}
