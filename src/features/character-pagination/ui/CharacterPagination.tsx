import type { ReactElement } from 'react';

export interface CharacterPaginationProps {
  readonly currentPage: number;
  readonly totalPages: number;
  readonly hasPrevPage: boolean;
  readonly hasNextPage: boolean;
  readonly onPageChange: (nextPage: number) => void;
}

export function CharacterPagination({
  currentPage,
  totalPages,
  hasPrevPage,
  hasNextPage,
  onPageChange,
}: CharacterPaginationProps): ReactElement {
  const safeTotalPages = Math.max(totalPages, 1);

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        className="btn btn--secondary"
        disabled={!hasPrevPage}
        onClick={() => {
          onPageChange(currentPage - 1);
        }}
      >
        Previous
      </button>
      <span className="pagination__status" aria-live="polite">
        Page {currentPage} of {safeTotalPages}
      </span>
      <button
        type="button"
        className="btn btn--secondary"
        disabled={!hasNextPage}
        onClick={() => {
          onPageChange(currentPage + 1);
        }}
      >
        Next
      </button>
    </nav>
  );
}
