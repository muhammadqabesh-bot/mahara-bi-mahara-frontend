import Button from "./Button";

function getVisiblePages(page, totalPages) {
  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  const end = Math.min(totalPages, start + 4);
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

export default function Pagination({
  page,
  totalPages,
  onPageChange,
  disabled = false,
}) {
  if (!totalPages || totalPages <= 1) return null;

  const pages = getVisiblePages(page, totalPages);

  return (
    <nav
      aria-label="التنقل بين صفحات النتائج"
      className="flex flex-wrap items-center justify-center gap-2"
      dir="rtl"
    >
      <Button
        type="button"
        variant="outline"
        size="xsm"
        disabled={disabled || page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="min-w-0 px-3"
      >
        السابق
      </Button>
      {pages[0] > 1 && (
        <>
          <PageButton
            pageNumber={1}
            currentPage={page}
            disabled={disabled}
            onPageChange={onPageChange}
          />
          {pages[0] > 2 && <span className="px-1 text-neutral-500">…</span>}
        </>
      )}
      {pages.map((pageNumber) => (
        <PageButton
          key={pageNumber}
          pageNumber={pageNumber}
          currentPage={page}
          disabled={disabled}
          onPageChange={onPageChange}
        />
      ))}
      {pages.at(-1) < totalPages && (
        <>
          {pages.at(-1) < totalPages - 1 && (
            <span className="px-1 text-neutral-500">…</span>
          )}
          <PageButton
            pageNumber={totalPages}
            currentPage={page}
            disabled={disabled}
            onPageChange={onPageChange}
          />
        </>
      )}
      <Button
        type="button"
        variant="outline"
        size="xsm"
        disabled={disabled || page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className="min-w-0 px-3"
      >
        التالي
      </Button>
    </nav>
  );
}

function PageButton({ pageNumber, currentPage, disabled, onPageChange }) {
  const isCurrent = pageNumber === currentPage;
  return (
    <Button
      type="button"
      variant={isCurrent ? "primary" : "outline"}
      size="xsm"
      aria-label={`الصفحة ${pageNumber}`}
      aria-current={isCurrent ? "page" : undefined}
      disabled={disabled}
      onClick={() => onPageChange(pageNumber)}
      className="h-9 w-9 min-w-0 rounded-full px-0"
    >
      {pageNumber}
    </Button>
  );
}
