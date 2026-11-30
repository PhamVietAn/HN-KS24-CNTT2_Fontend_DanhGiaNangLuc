import { useEffect, useState } from 'react';

// Trả về value sau khi value ngừng thay đổi trong `delay` ms.
// Mỗi lần value đổi, hẹn giờ cũ bị huỷ (clearTimeout) nên gõ liền "noi" chỉ ra một giá trị cuối.
export default function useDebounce(value, delay = 450) {
    const [debounced, setDebounced] = useState(value);

    useEffect(() => {
        const t = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(t);
    }, [value, delay]);

    return debounced;
}
