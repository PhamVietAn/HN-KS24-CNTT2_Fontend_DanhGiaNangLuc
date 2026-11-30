import { useEffect, useState } from 'react';
import api from '../api/axiosClient';

// Bản sửa của src/ai/useProductSearch_ai.js (Mục 4.3.4c).
// Khác bản AI:
//  - Mỗi lần tham số đổi, cleanup của useEffect gọi controller.abort() → request cũ bị huỷ,
//    nên response chậm của từ khoá cũ không thể ghi đè kết quả của từ khoá mới nhất.
//  - Request bị huỷ (ERR_CANCELED) bị bỏ qua, không hiển thị thành lỗi.
//  - Kết quả lưu kèm "key" của bộ tham số đã gọi; loading = key kết quả khác key hiện tại.
//    Vì vậy trang không bao giờ hiển thị dữ liệu của bộ tham số cũ như thể là dữ liệu mới.
//  - limit nằm trong mảng phụ thuộc; tham số rỗng không gửi lên API.
//  - Lỗi lấy message của server (err.response.data.message).
export default function useProductSearch({ q = '', category = '', status = '', page = 1, limit = 15 }) {
    const keyword = q.trim();
    const [reloadKey, setReloadKey] = useState(0);
    const key = [keyword, category, status, page, limit, reloadKey].join('|');
    const [result, setResult] = useState({ key: null, products: [], total: 0, error: null });

    useEffect(() => {
        const controller = new AbortController();
        const params = { page, limit };
        if (keyword) params.q = keyword;
        if (category) params.category = category;
        if (status) params.status = status;

        api.get('/products', { params, signal: controller.signal })
            .then((res) => setResult({ key, products: res.data.data, total: res.data.total, error: null }))
            .catch((err) => {
                if (err.code === 'ERR_CANCELED') return; // request cũ bị huỷ, bỏ qua
                setResult({ key, products: [], total: 0, error: err.response?.data?.message ?? err.message });
            });

        return () => controller.abort(); // tham số đổi hoặc component gỡ → huỷ request cũ
        // key đã gồm keyword, category, status, page, limit, reloadKey
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);

    const loading = result.key !== key;
    return {
        products: result.products,
        total: result.total,
        error: loading ? null : result.error,
        loading,
        reload: () => setReloadKey((k) => k + 1),
    };
}
