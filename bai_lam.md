# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 04
- **Họ tên:**
- **Lớp:**
- **Link repository:**
- **Hệ điều hành (Windows/macOS):**
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):**
- **Phiên bản Node.js (gõ `node -v`):**

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục homechef_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [ ] 4.1.1. Bố cục trang
- [ ] 4.1.2. Bảng sản phẩm
- [ ] 4.1.3. Định dạng dữ liệu
- [ ] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục homechef_admin.

- [ ] 4.2.1. Tải danh sách
- [ ] 4.2.2. Form thêm sản phẩm
- [ ] 4.2.3. Gửi form
- [ ] 4.2.4. Sửa sản phẩm
- [ ] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [ ] 4.3.1. Tìm kiếm và lọc
- [ ] 4.3.2. Phân trang
- [ ] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Mở http://localhost:5173/products.
2. Gõ noi vào ô tìm kiếm, chờ đến khi URL đổi thành ?q=noi. Trên tab Network sẽ thấy    request q=noi đang chờ (bị trễ 2,5 giây).
3. Trong lúc request đó chưa xong (khoảng 1 giây sau), xoá ô tìm kiếm và gõ dao.
```

Kết quả hiển thị:

```text
- Danh sách các sản phẩm "Dao…" hiện ra trước.
- Khoảng 2 giây sau, danh sách bị thay bằng các sản phẩm "Nồi…/Chảo…" (ví dụ "Bộ nồi 3 chiếc Pro", "Nồi lẩu 30cm Pro"), trong khi ô tìm kiếm và URL vẫn là dao.
```

Kết quả đúng:

```text
danh sách chỉ có sản phẩm khớp "dao" (Dao thái thịt Nhật, Dao chặt xương…) và giữ nguyên như vậy
```

#### b) Vì sao hook hiển thị sai

- Hook AI không huỷ request cũ khi từ khoá đổi, và không kiểm tra response trả về có thuộc từ khoá hiện tại hay không.
- Request "noi" gửi trước nhưng trễ 2,5 giây, nên trả về sau request "dao" (trễ 0,1 giây). setData của request "noi" chạy sau cùng và ghi đè kết quả đúng.
- Có thể nói thêm: loading bị tắt ngay khi request "dao" xong, dù request "noi" vẫn còn chạy.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Làm mục 4.3: tìm kiếm, lọc, phân trang, đồng bộ URL | Hook `useDebounce` (450 ms) và `ProductListPage` dùng `useSearchParams` lưu q, category, status, page trên URL (`src/hooks/useDebounce.js`, `src/pages/ProductListPage.jsx`) | Giữ | Đúng yêu cầu đề: debounce tự viết, URL là nguồn trạng thái duy nhất, đổi bộ lọc thì xoá `page` để về trang 1 | Gõ liền "noi" → tab Network chỉ có 1 request `q=noi`. Mở `/products?q=dao&category=knife&status=active&page=2` → ô tìm kiếm, ô lọc, số trang đúng; Back/Forward đúng |
| 2 | Làm mục 4.3: tìm kiếm, lọc, phân trang, đồng bộ URL | Hook `useProductSearch` lưu kết quả kèm `key` của bộ tham số, `loading = result.key !== key`, huỷ request cũ bằng `AbortController` (`src/hooks/useProductSearch.js`) | Giữ | Không có `key` thì khi bấm Back trang có thể đọc nhầm `total` cũ và tự chuyển sai trang | Chạy `npm run api:cham`, gõ "noi" rồi đổi sang "dao" → request `q=noi` hiện (canceled) trong Network, danh sách vẫn là các sản phẩm Dao |
| 3 | Viết test kiểm tra race "noi" chậm, "dao" nhanh | Test dùng độ trễ "noi" 300 ms và chờ bằng `act(sleep)` (file test tạm, đã xoá) | Sửa | Trễ 300 ms thì "noi" trả về trước khi gõ "dao" nên không tạo race thật; `act` dài làm request bị dồn đến cuối nên test báo sai | Viết lại với trễ 1,5 s và `waitFor` → hook đã sửa: request noi bị huỷ; hook AI: danh sách bị thay bằng "Bộ nồi 3 chiếc Pro…" |
| 4 | Trang thêm không quay lại được, thêm nút quay lại và link ở chữ HomeChef Admin | Hàm `goBack()`: `history.state.idx > 0` thì `navigate(-1)`, ngược lại về `/products`; header dùng `<Link to="/products">` (`src/pages/ProductFormPage.jsx`, `src/components/Layout.jsx`) | Giữ | Quay lại giữ nguyên bộ lọc và số trang; mở thẳng link `/products/new` thì không bị thoát khỏi app | Lọc danh mục Dao kéo, sang trang 2 → Thêm sản phẩm → Quay lại → URL vẫn là `?category=knife&page=2`, hiện "2 / 2" |

## Ghi chú (không tính điểm)

(Trường hợp biên em đã xử lý và cách xử lý, ví dụ từ khoá chỉ có khoảng trắng, page=-3, page=999 – xoá dòng này)
