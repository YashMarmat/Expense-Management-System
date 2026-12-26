import { ChevronLeft, ChevronRight } from "lucide-react";
export default function Pagination({ data, setPage }) {
  return (
    <footer>
      <span>{data.total} records</span>
      <button
        disabled={data.page <= 1}
        aria-label="Previous page"
        onClick={() => setPage(data.page - 1)}
      >
        <ChevronLeft />
      </button>
      {data.page} / {Math.max(data.pages, 1)}
      <button
        disabled={data.page >= data.pages}
        aria-label="Next page"
        onClick={() => setPage(data.page + 1)}
      >
        <ChevronRight />
      </button>
    </footer>
  );
}
