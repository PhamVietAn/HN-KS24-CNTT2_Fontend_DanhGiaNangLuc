import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient';
import ProductTable from '../components/ProductTable';
import ConfirmDialog from '../components/ConfirmDialog';
import Pagination from '../components/Pagination';
import useProductSearch from '../hooks/useProductSearch';
import useCategories from '../hooks/useCategories';
import useDebounce from '../hooks/useDebounce';
import { useToast } from '../context/ToastContext';

const PAGE_SIZE = 15;

// "2" → 2; "-3", "abc", "1.5", null → 1
function parsePage(raw) {
    const n = Number(raw);
    return Number.isInteger(n) && n >= 1 ? n : 1;
}

export default function ProductListPage() {
    const navigate = useNavigate();
    const { showToast } = useToast();
    const categories = useCategories();

    // URL là nguồn dữ liệu duy nhất cho từ khoá, bộ lọc và trang (Mục 4.3.3)
    const [searchParams, setSearchParams] = useSearchParams();
    const q = (searchParams.get('q') ?? '').trim();
    const category = searchParams.get('category') ?? '';
    const status = searchParams.get('status') ?? '';
    const rawPage = searchParams.get('page');
    const page = parsePage(rawPage);

    const { products, total, loading, error, reload } = useProductSearch({ q, category, status, page, limit: PAGE_SIZE });
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

    // Ô tìm kiếm có state riêng để gõ mượt; chỉ ghi lên URL (và gọi API) sau 450 ms ngừng gõ
    const [keyword, setKeyword] = useState(q);
    const debouncedKeyword = useDebounce(keyword, 450);

    const [target, setTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    // Ghi thay đổi lên URL; giá trị rỗng hoặc page = 1 thì bỏ khỏi URL cho gọn
    function updateParams(changes, options) {
        const next = new URLSearchParams(searchParams);
        Object.entries(changes).forEach(([k, v]) => {
            if (v === '' || v === null || v === undefined || (k === 'page' && v === 1)) next.delete(k);
            else next.set(k, String(v));
        });
        setSearchParams(next, options);
    }

    // Gõ xong (đã debounce) → ghi q lên URL và về trang 1
    useEffect(() => {
        const k = debouncedKeyword.trim(); // từ khoá chỉ có khoảng trắng = không tìm
        if (k === q) return;
        updateParams({ q: k, page: null });
        // Chỉ chạy khi giá trị debounce đổi; không theo q, để Back/Forward không bị ghi đè
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [debouncedKeyword]);

    // URL đổi (Back/Forward, mở link) → cập nhật lại ô tìm kiếm
    useEffect(() => {
        setKeyword((cur) => (cur.trim() === q ? cur : q));
    }, [q]);

    // Trường hợp biên: page trên URL không hợp lệ (page=-3, page=abc) hoặc vượt trang cuối (page=999)
    useEffect(() => {
        if (rawPage === null) return;
        if (String(page) !== rawPage) {
            updateParams({ page: 1 }, { replace: true });
        } else if (!loading && !error && total > 0 && page > totalPages) {
            updateParams({ page: totalPages }, { replace: true });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [rawPage, page, loading, error, total, totalPages]);

    async function confirmDelete() {
        setDeleting(true);
        try {
            await api.delete(`/products/${target.id}`);
            showToast('Đã xoá sản phẩm');
            setTarget(null);
            reload();
        } catch (err) {
            showToast(err.response?.data?.message ?? 'Xoá thất bại');
            setTarget(null);
        } finally {
            setDeleting(false);
        }
    }

    // page vượt quá trang cuối: đang chờ chuyển về trang cuối, coi như đang tải
    const outOfRange = !loading && !error && products.length === 0 && total > 0;
    const showLoading = loading || outOfRange;

    return (
        <>
            <div className="page-head">
                <h1>Sản phẩm</h1>
                <button type="button" className="btn btn-primary" data-testid="add-button" onClick={() => navigate('/products/new')}>
                    Thêm sản phẩm
                </button>
            </div>

            <div className="filters">
                <input
                    type="search"
                    data-testid="search-input"
                    aria-label="Tìm theo tên hoặc SKU"
                    placeholder="Tìm theo tên hoặc SKU"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                />
                <select
                    data-testid="category-filter"
                    aria-label="Lọc theo danh mục"
                    value={category}
                    onChange={(e) => updateParams({ category: e.target.value, page: null })}
                >
                    <option value="">Tất cả</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <select
                    data-testid="status-filter"
                    aria-label="Lọc theo trạng thái"
                    value={status}
                    onChange={(e) => updateParams({ status: e.target.value, page: null })}
                >
                    <option value="">Tất cả</option>
                    <option value="active">Đang bày bán</option>
                    <option value="inactive">Tạm ngưng bán</option>
                </select>
            </div>

            {showLoading && <p data-testid="loading">Đang tải...</p>}

            {!loading && error && (
                <div data-testid="error-message" className="error-box">
                    <p>{error}</p>
                    <button type="button" data-testid="retry-button" onClick={reload}>Thử lại</button>
                </div>
            )}

            {!showLoading && !error && products.length === 0 && <p data-testid="empty-state">Không có sản phẩm nào</p>}

            {!showLoading && !error && products.length > 0 && (
                <>
                    <ProductTable
                        products={products}
                        categories={categories}
                        onEdit={(p) => navigate(`/products/${p.id}/edit`)}
                        onDelete={setTarget}
                    />
                    <Pagination page={page} totalPages={totalPages} onChange={(p) => updateParams({ page: p })} />
                </>
            )}

            {target && (
                <ConfirmDialog
                    message={`Xoá sản phẩm "${target.name}"?`}
                    busy={deleting}
                    onYes={confirmDelete}
                    onNo={() => setTarget(null)}
                />
            )}
        </>
    );
}
