# Hướng dẫn — Luồng và mục tiêu của các TODO trong project

Tệp này giải thích mục tiêu, luồng hoạt động và cách kiểm thử cho từng phần //TODO trong project `Test`.

---

## Câu 1 — Lấy danh sách khóa học (useState + useEffect)

- File: `src/pages/CourseListPage.jsx`
- Mục tiêu:
  - Khi component mount, gọi `mockApi.getCourses()` để lấy dữ liệu khóa học.
  - Quản lý 3 state: `courses` (mảng), `loading` (boolean), `error` (string|null).
- Luồng:
  1. Component mount → `useEffect(..., [])` chạy.
  2. `setLoading(true)` và `setError(null)`.
  3. Gọi `mockApi.getCourses()` (chú ý gọi hàm: `getCourses()` chứ không phải `getCourses`).
  4. Thành công -> `setCourses(response.data)`.
  5. Lỗi -> `setError(err.message || 'Lỗi khi tải dữ liệu')` (chú ý `message`, không phải `massage`).
  6. Cuối cùng `.finally()` -> `setLoading(false)`.
- UI:
  - Khi `loading === true` hiển thị: `<div className="loading">...</div>`.
  - Khi `error` khác null hiển thị: `<div className="error-box">{error}</div>`.
- Kiểm thử nhanh: mở trang `/courses` và đảm bảo ảnh + thông tin xuất hiện; tắt mạng mô phỏng để kiểm tra message lỗi.

---

## Câu 2 — Search & Filter state

- File: `src/pages/CourseListPage.jsx`
- Mục tiêu:
  - Thêm 3 state: `keyword`, `levelFilter`, `sortBy`.
  - Cập nhật state từ input/select để điều khiển danh sách hiển thị.
- Luồng:
  - Người dùng gõ vào input → `onChange` cập nhật `keyword`.
  - Người dùng chọn level → `setLevelFilter` cập nhật.
  - Người dùng chọn sắp xếp → `setSortBy` cập nhật.
- Kiểm thử: gõ tên khóa học, chọn trình độ, thay đổi sort, quan sát số lượng hiển thị và thứ tự.

---

## Câu 3 — useMemo để tính `filteredCourses`

- File: `src/pages/CourseListPage.jsx`
- Mục tiêu:
  - Dùng `useMemo` để tránh tính toán lại không cần thiết.
  - Lọc theo `keyword` (không phân biệt hoa-thường), theo `levelFilter` nếu có, rồi sort theo `sortBy`.
- Luồng tính toán (trong useMemo):
  1. Bắt đầu từ `courses` toàn bộ.
  2. Lọc: `title.toLowerCase().includes(keyword.toLowerCase())`.
  3. Nếu `levelFilter` !== '' → tiếp tục lọc `course.level === levelFilter`.
  4. Sắp xếp nếu `sortBy` là `price-asc` hoặc `price-desc`.
- Dependencies của `useMemo`: `[courses, keyword, levelFilter, sortBy]`.

---

## Câu 4 — `handleAddToCart` (useCallback + Recoil)

- File: `src/pages/CourseListPage.jsx` (và có thể được dùng ở `CourseDetailPage.jsx`)
- Mục tiêu:
  - Khi người dùng nhấn "Thêm vào giỏ", cập nhật atom `cartState` (Recoil) theo logic:
    - Nếu item đã tồn tại trong `cartState` → tăng `quantity` lên 1.
    - Nếu chưa có → thêm item mới với `quantity: 1`.
  - Hiển thị `alert('Đã thêm vào giỏ hàng!')` sau khi cập nhật.
- Luồng xuyên suốt:
  1. `CourseCard`/`CourseDetailPage` gọi `onAddToCart(course)`.
  2. `handleAddToCart` dùng `setCart(prev => ...)` để cập nhật atom `cartState`.
  3. Recoil cập nhật tất cả component đọc `cartState` (ví dụ App badge, CartPage).
  4. Nếu CartPage có effect lưu `localStorage`, dữ liệu cũng được persist.
- Gợi ý code (ngắn):

```js
const setCart = useSetRecoilState(cartState);
const handleAddToCart = useCallback(
  (course) => {
    setCart((prev) => {
      const found = prev.find((i) => i.id === course.id);
      if (found)
        return prev.map((i) =>
          i.id === course.id ? { ...i, quantity: i.quantity + 1 } : i,
        );
      return [
        ...prev,
        {
          id: course.id,
          title: course.title,
          price: course.price,
          image: course.image,
          quantity: 1,
        },
      ];
    });
    alert("Đã thêm vào giỏ hàng!");
  },
  [setCart],
);
```

---

## Câu 5 — Component `CourseCard`

- File: `src/pages/CourseListPage.jsx` (định nghĩa cuối file) hoặc có thể tách vào `src/components/CourseCard.jsx`
- Mục tiêu:
  - Nhận props: `course`, `onAddToCart`.
  - Hiển thị: `image`, `level`, `title`, `instructor`, `price` (định dạng VND).
  - Có 2 nút:
    - `Link` tới `/courses/:id` (Xem chi tiết)
    - `button` gọi `onAddToCart(course)` (Thêm vào giỏ)
- Lưu ý format tiền:

```js
new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(
  price,
);
```

---

## Câu 6 — Custom hook `useFetch` & CourseDetailPage

- File hook: `src/hooks/useFetch.js`
- File sử dụng: `src/pages/CourseDetailPage.jsx`
- Mục tiêu hook:
  - Nhận `asyncFn` và `deps`, quản lý `data`, `loading`, `error` tự động.
  - Khi mount hoặc deps thay đổi → gọi `asyncFn()`.
- Cách sử dụng ở `CourseDetailPage`:

```js
const {
  data: course,
  loading,
  error,
} = useFetch(() => mockApi.getCourseById(id), [id]);
```

- Luồng: lấy `id` bằng `useParams`, dùng hook để fetch, hiển thị loading/error/detail. Nút "Thêm vào giỏ" sẽ gọi `setCart` giống câu 4 và `navigate('/cart')`.

---

## Câu 7 — `userState` Recoil (LoginPage)

- File: `src/store/atoms.js` (định nghĩa) và `src/pages/LoginPage.jsx` (sử dụng)
- Mục tiêu:
  - Atom `userState` lưu `null` hoặc `{ username, loginTime }`.
  - `LoginPage` dùng `useRecoilState(userState)` để đọc/ghi.
  - Nếu đã login: hiển thị thông tin và nút Đăng xuất (`setUser(null)`).
  - Nếu chưa login: form submit sẽ setUser với `loginTime` là `new Date().toLocaleString('vi-VN')`.

---

## Câu 8 — `cartState` Recoil (atom)

- File: `src/store/atoms.js`
- Mục tiêu:
  - Atom `cartState` dạng mảng: `[{ id, title, price, image, quantity }, ...]`.
  - Dùng ở nhiều nơi: `CourseListPage`, `CourseDetailPage`, `CartPage`, `App.jsx`.

---

## Câu 9 — Selector `cartTotalState`

- File: `src/store/atoms.js`
- Mục tiêu:
  - Selector trả tổng tiền: `sum(item.price * item.quantity)`.
  - Component không cần tự reduce nữa, chỉ dùng `useRecoilValue(cartTotalState)`.

---

## Câu 10 — `localStorage` persistence (CartPage)

- File: `src/pages/CartPage.jsx`
- Mục tiêu:
  - Khi component mount: nếu `localStorage` có `cart-items` → parse và `setItems(parsed)`.
  - Khi `items` thay đổi → lưu vào `localStorage.setItem('cart-items', JSON.stringify(items))`.
- Luồng: đảm bảo khi refresh trang, giỏ hàng vẫn còn.

---

## Câu 11 — `useReducer` (AddCoursePage)

- File: `src/pages/AddCoursePage.jsx`
- Mục tiêu:
  - Dùng `useReducer` để quản lý form dài gồm fields + `errors` + `submitting`.
  - Các action: `CHANGE_FIELD`, `SET_ERRORS`, `SUBMIT_START`, `SUBMIT_SUCCESS`, `SUBMIT_FAIL`.
  - Validate trước khi submit; nếu OK gọi `mockApi.createCourse(...)`.
- Luồng submit:
  1. Người dùng submit → validate.
  2. Nếu lỗi → dispatch `SET_ERRORS`, focus vào field lỗi bằng `ref`.
  3. Nếu OK → dispatch `SUBMIT_START`, gọi API, on success `SUBMIT_SUCCESS` và navigate('/courses').

---

## Câu 12 — `useRef` (focus input khi lỗi)

- File: `src/pages/AddCoursePage.jsx`
- Mục tiêu:
  - Tạo `titleInputRef` và gắn vào input tên khóa học.
  - Khi validate thấy lỗi ở `title`, gọi `titleInputRef.current.focus()` để user dễ sửa.

---

## Luồng hệ thống khi thêm vào giỏ (tổng hợp)

1. Người dùng bấm "Thêm vào giỏ" trên `CourseCard` hoặc `CourseDetailPage`.
2. Gọi `handleAddToCart(course)` (được truyền qua prop hoặc định nghĩa trong trang).
3. `handleAddToCart` dùng `setCart(prev => ...)` để cập nhật `cartState` (Recoil).
4. Các component đọc `cartState` (ví dụ `App.jsx` badge, `CartPage`) tự render lại.
5. Nếu CartPage có `useEffect` để lưu `localStorage`, dữ liệu được persist.
6. `cartTotalState` selector tính toán tổng tiền tự động.

---

## Kiểm thử end-to-end đơn giản

1. Mở app, vào `/courses`.
2. Kiểm tra danh sách hiển thị (ảnh + thông tin). Nếu chỉ thấy ảnh, hoàn thiện `CourseCard`.
3. Bấm "Thêm vào giỏ" → xem alert, mở `/cart` kiểm tra có item.
4. Thay đổi số lượng (nút +/-) → giá thành và `cartTotalState` cập nhật.
5. Refresh trang → item vẫn tồn nếu `localStorage` đã được bật.

---

## Ghi chú kỹ thuật & lỗi thường gặp

- Gọi API: nhớ viết `mockApi.getCourses()` (có `()`), không phải `.getCourses`.
- Lỗi thuộc tính lỗi: dùng `err.message`, không dùng `err.massage`.
- Nếu Recoil không hoạt động: kiểm tra `main.jsx` có `RecoilRoot` bọc app.
- Nếu UI không show title/instructor/price: kiểm tra `CourseCard` chưa render các field.

---

Nếu muốn, tôi có thể luôn cập nhật file này thành `README_TODO.md` trong repo, hoặc tự chèn các đoạn code hoàn chỉnh vào các file tương ứng. Bạn muốn tôi tiếp tục tự động sửa các file (theo hướng dẫn ở đây) hay chỉ để bạn copy thủ công?
