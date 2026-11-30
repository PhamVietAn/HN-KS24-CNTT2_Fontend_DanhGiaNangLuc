export default function Pagination({ page, totalPages, onChange }) {
    return (
        <div className="pagination" data-testid="pagination">
            <button type="button" className="btn btn-outline btn-sm" data-testid="page-prev" disabled={page <= 1} onClick={() => onChange(page - 1)}>
                ‹ Trước
            </button>
            <span data-testid="page-current">{page} / {totalPages}</span>
            <button type="button" className="btn btn-outline btn-sm" data-testid="page-next" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
                Sau ›
            </button>
        </div>
    );
}
