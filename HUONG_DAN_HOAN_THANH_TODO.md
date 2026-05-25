# 📚 Hướng Dẫn Hoàn Thành Các TODO - React Final Exam

Dưới đây là hướng dẫn chi tiết cách hoàn thành từng phần //TODO với code examples.

---

## **CÂUUU 1️⃣ - useState + useEffect + Fetch API (CourseListPage.jsx)**

**Yêu cầu:**

- Tạo state cho `courses`, `loading`, `error`
- Gọi `mockApi.getCourses()` khi component mount
- Hiển thị loading và error UI khi cần

**Code hướng dẫn:**

```jsx
import { useState, useEffect } from "react";

export default function CourseListPage() {
  // ✅ Step 1: Khai báo 3 states
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ✅ Step 2: useEffect để fetch dữ liệu khi mount
  useEffect(() => {
    // Đặt loading = true trước khi gọi API
    setLoading(true);
    setError(null);

    // Gọi API
    mockApi
      .getCourses()
      .then((response) => {
        // Lưu dữ liệu vào state
        setCourses(response.data);
      })
      .catch((err) => {
        // Lưu lỗi nếu có
        setError(err.message || "Lỗi khi tải dữ liệu");
      })
      .finally(() => {
        // Luôn set loading = false khi xong (dù thành công hay lỗi)
        setLoading(false);
      });
  }, []); // Dependencies trống = chỉ chạy lần mount

  // ... rest of component
}
```

---

## **CÂUU 2️⃣ - useState cho Search & Filter (CourseListPage.jsx)**

**Yêu cầu:**

- Tạo state `keyword` cho tìm kiếm theo tên
- Tạo state `levelFilter` cho lọc theo trình độ
- Tạo state `sortBy` cho sắp xếp theo giá

**Code hướng dẫn:**

```jsx
export default function CourseListPage() {
  // ... câu 1 code

  // ✅ Tạo 3 states cho filter & sort
  const [keyword, setKeyword] = useState("");
  const [levelFilter, setLevelFilter] = useState("");
  const [sortBy, setSortBy] = useState("");

  return (
    <div>
      <input
        type="text"
        placeholder="🔍 Tìm theo tên khóa học..."
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)} // ✅ Cập nhật khi người dùng gõ
      />
      <select
        value={levelFilter}
        onChange={(e) => setLevelFilter(e.target.value)} // ✅ Cập nhật khi chọn level
      >
        <option value="">Tất cả trình độ</option>
        <option value="Cơ bản">Cơ bản</option>
        <option value="Trung bình">Trung bình</option>
        <option value="Nâng cao">Nâng cao</option>
      </select>
      <select
        value={sortBy}
        onChange={(e) => setSortBy(e.target.value)} // ✅ Cập nhật khi chọn sort
      >
        <option value="">Mặc định</option>
        <option value="price-asc">Giá tăng dần</option>
        <option value="price-desc">Giá giảm dần</option>
      </select>
    </div>
  );
}
```

---

## **CÂUU 3️⃣ - useMemo cho Filter & Sort (CourseListPage.jsx)**

**Yêu cầu:**

- Lọc theo keyword (không phân biệt hoa/thường)
- Lọc theo level (nếu có)
- Sắp xếp theo giá (tăng/giảm)
- Sử dụng useMemo để tối ưu hiệu suất

**Code hướng dẫn:**

```jsx
import { useMemo } from "react";

export default function CourseListPage() {
  // ... câu 1 & 2 code

  // ✅ useMemo để tính filteredCourses
  const filteredCourses = useMemo(() => {
    // Step 1: Lọc theo keyword (tìm trong title, không phân biệt hoa/thường)
    let result = courses.filter((course) =>
      course.title.toLowerCase().includes(keyword.toLowerCase()),
    );

    // Step 2: Lọc theo level nếu levelFilter không rỗng
    if (levelFilter) {
      result = result.filter((course) => course.level === levelFilter);
    }

    // Step 3: Sắp xếp theo giá
    if (sortBy === "price-asc") {
      result = result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      result = result.sort((a, b) => b.price - a.price);
    }

    return result;
  }, [courses, keyword, levelFilter, sortBy]); // ✅ Dependencies phải bao gồm tất cả biến sử dụng

  // ... rest of component
}
```

**Giải thích Dependencies:**

- Khi `courses` thay đổi → recalculate
- Khi `keyword` thay đổi → recalculate
- Khi `levelFilter` thay đổi → recalculate
- Khi `sortBy` thay đổi → recalculate

---

## **CÂUU 4️⃣ - useCallback + Recoil Cart (CourseListPage.jsx)**

**Yêu cầu:**

- Viết hàm `handleAddToCart` với useCallback
- Dùng Recoil để lưu giỏ hàng global
- Nếu course đã có trong cart → tăng quantity
- Nếu chưa có → thêm mới với quantity = 1

**Code hướng dẫn:**

```jsx
import { useCallback } from "react";
import { useSetRecoilState } from "recoil";
import { cartState } from "../store/atoms";

export default function CourseListPage() {
  // ... câu 1-3 code

  // ✅ Lấy hàm setCart từ Recoil
  const setCart = useSetRecoilState(cartState);

  // ✅ useCallback để tránh tạo hàm mới mỗi lần render
  const handleAddToCart = useCallback(
    (course) => {
      setCart((prevCart) => {
        // Kiểm tra xem course đã có trong cart chưa
        const existingItem = prevCart.find((item) => item.id === course.id);

        if (existingItem) {
          // ✅ Nếu có rồi → tăng quantity lên 1
          return prevCart.map((item) =>
            item.id === course.id
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          );
        } else {
          // ✅ Nếu chưa có → thêm mới
          return [
            ...prevCart,
            {
              id: course.id,
              title: course.title,
              price: course.price,
              image: course.image,
              quantity: 1,
            },
          ];
        }
      });
      alert("Đã thêm vào giỏ hàng!");
    },
    [setCart],
  ); // Dependency là setCart

  // ... rest of component
}
```

---

## **CÂUU 5️⃣ - Component CourseCard (CourseListPage.jsx)**

**Yêu cầu:**

- Tạo component CourseCard hiển thị thông tin khóa học
- Có 2 nút: "Xem chi tiết" và "Thêm vào giỏ"
- Format giá theo định dạng VND

**Code hướng dẫn:**

```jsx
import { Link } from "react-router-dom";

function CourseCard({ course, onAddToCart }) {
  // ✅ Helper function format tiền VND
  const formatPrice = (price) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);

  return (
    <div className="course-card">
      {/* ✅ Hình ảnh khóa học */}
      <img src={course.image} alt={course.title} />

      <div className="course-card-body">
        {/* ✅ Badge trình độ */}
        <span className="level">{course.level}</span>

        {/* ✅ Tên khóa học */}
        <h3>{course.title}</h3>

        {/* ✅ Tên giảng viên */}
        <p className="instructor">👨‍🏫 {course.instructor}</p>

        {/* ✅ Giá (định dạng VND) */}
        <p className="price">{formatPrice(course.price)}</p>
      </div>

      <div className="course-card-footer">
        {/* ✅ Nút xem chi tiết - dùng Link để navigate */}
        <Link to={`/courses/${course.id}`} className="btn btn-outline btn-sm">
          Xem chi tiết
        </Link>

        {/* ✅ Nút thêm vào giỏ - gọi callback */}
        <button
          className="btn btn-primary btn-sm"
          onClick={() => onAddToCart(course)}
        >
          🛒 Thêm vào giỏ
        </button>
      </div>
    </div>
  );
}
```

---

## **CÂUU 6️⃣ - Custom Hook useFetch (useFetch.js)**

**Yêu cầu:**

- Viết hook `useFetch(asyncFn, deps)`
- Tự động gọi asyncFn khi mount hoặc deps thay đổi
- Trả về { data, loading, error }

**Code hướng dẫn:**

```jsx
import { useState, useEffect } from "react";

export function useFetch(asyncFn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  useEffect(() => {
    setLoading(true);
    setError(null);
    asyncFn()
      .then((response) => {
        setData(response.data);
      })
      .catch((err) => {
        setError(err.message || "Có lỗi xảy ra");
      })
      .finally(() => {
        setLoading(false);
      });
  }, deps); 
  return { data, loading, error };
}
```

---

## **CÂUU 6️⃣ (tiếp) - Sử dụng useFetch ở CourseDetailPage.jsx**

**Code hướng dẫn:**

```jsx
import { useParams, useNavigate } from "react-router-dom";
import { useFetch } from "../hooks/useFetch";
import { mockApi } from "../api/mockApi";
import { useSetRecoilState } from "recoil";
import { cartState } from "../store/atoms";

export default function CourseDetailPage() {
  // ✅ Step 1: Lấy id từ URL
  const { id } = useParams();

  // ✅ Step 2: Sử dụng custom hook useFetch
  const {
    data: course,
    loading,
    error,
  } = useFetch(
    () => mockApi.getCourseById(id),
    [id], // ✅ Dependencies: id (khi id thay đổi -> fetch lại)
  );

  // ✅ Step 3: Lấy setCart từ Recoil
  const setCart = useSetRecoilState(cartState);
  const navigate = useNavigate();

  // ✅ Step 4: Handler thêm vào giỏ
  const handleAddToCart = () => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === course.id);
      if (existingItem) {
        return prevCart.map((item) =>
          item.id === course.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      } else {
        return [
          ...prevCart,
          {
            id: course.id,
            title: course.title,
            price: course.price,
            image: course.image,
            quantity: 1,
          },
        ];
      }
    });
    // ✅ Sau khi thêm vào giỏ, chuyển sang trang giỏ hàng
    navigate("/cart");
  };

  if (loading) return <div className="loading">⏳ Đang tải...</div>;
  if (error) return <div className="error-box">❌ {error}</div>;
  if (!course) return null;

  return (
    <div>
      {/* ... code JSX */}
      <button className="btn btn-success" onClick={handleAddToCart}>
        🛒 Thêm vào giỏ hàng
      </button>
    </div>
  );
}
```

---

## **CÂUU 7️⃣ - Recoil userState (atoms.js & LoginPage.jsx)**

### **Part 1: Định nghĩa userState trong atoms.js**

**Code hướng dẫn:**

```jsx
import { atom } from "recoil";

// ✅ Tạo atom userState
export const userState = atom({
  key: "userState", // ✅ Key duy nhất trong toàn ứng dụng
  default: null, // ✅ Mặc định: chưa đăng nhập
});
```

### **Part 2: Sử dụng userState ở LoginPage.jsx**

**Code hướng dẫn:**

```jsx
import { useState } from "react";
import { useRecoilState } from "recoil";
import { userState } from "../store/atoms";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // ✅ useRecoilState để đọc và ghi user
  const [user, setUser] = useRecoilState(userState);

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");

    // ✅ Kiểm tra dữ liệu
    if (!username.trim()) {
      setError("Vui lòng nhập tên đăng nhập");
      return;
    }
    if (!password.trim()) {
      setError("Vui lòng nhập mật khẩu");
      return;
    }

    // ✅ Lưu user vào Recoil
    setUser({
      username: username,
      loginTime: new Date().toLocaleString("vi-VN"),
    });

    // Clear form
    setUsername("");
    setPassword("");
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        {user ? (
          // ✅ Nếu đã đăng nhập: hiển thị thông tin
          <div style={{ textAlign: "center" }}>
            <h2>👋 Xin chào!</h2>
            <p style={{ fontSize: 18, marginBottom: 8 }}>
              <b>{user.username}</b>
            </p>
            <p style={{ color: "#6b7280", fontSize: 14, marginBottom: 16 }}>
              Đăng nhập lúc: {user.loginTime}
            </p>
            <button
              className="btn btn-danger"
              onClick={() => setUser(null)} // ✅ Đăng xuất
            >
              🚪 Đăng xuất
            </button>
          </div>
        ) : (
          // ✅ Nếu chưa đăng nhập: hiển thị form
          <>
            <h2>🔐 Đăng nhập</h2>
            <form onSubmit={handleLogin}>
              {error && <div className="error-box">{error}</div>}
              <div className="form-group">
                <label>Tên đăng nhập</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Nhập tên đăng nhập"
                />
              </div>
              <div className="form-group">
                <label>Mật khẩu</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu"
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: "100%" }}
              >
                Đăng nhập
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
```

---

## **CÂUU 8️⃣ - Recoil cartState (atoms.js & App.jsx)**

### **Part 1: Định nghĩa cartState trong atoms.js**

**Code hướng dẫn:**

```jsx
import { atom } from "recoil";

// ✅ Tạo atom cartState
export const cartState = atom({
  key: "cartState", // ✅ Key duy nhất
  default: [], // ✅ Mặc định: giỏ hàng rỗng
  // Cấu trúc item: { id, title, price, image, quantity }
});
```

### **Part 2: Sử dụng cartState ở App.jsx**

**Code hướng dẫn:**

```jsx
import { useRecoilValue } from "recoil";
import { cartState } from "./store/atoms";

function App() {
  // ✅ Dùng useRecoilValue để chỉ đọc (không cần ghi)
  const cartItems = useRecoilValue(cartState);

  // ✅ Tính tổng số sản phẩm (sum của quantity)
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="app">
      <nav className="navbar">
        {/* ... */}
        <NavLink to="/cart">
          🛒 Giỏ hàng
          {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
        </NavLink>
      </nav>
      {/* ... */}
    </div>
  );
}
```

---

## **CÂUU 9️⃣ - Recoil Selector cartTotalState (atoms.js)**

**Code hướng dẫn:**

```jsx
import { atom, selector } from "recoil";

export const cartState = atom({
  key: "cartState",
  default: [],
});

// ✅ Tạo selector tính tổng tiền TỰ ĐỘNG
export const cartTotalState = selector({
  key: "cartTotalState",
  get: ({ get }) => {
    const items = get(cartState);
    // ✅ Tính tổng: price * quantity của tất cả items
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  },
});
```

**Ưu điểm của Selector:**

- Tự động recalculate khi cartState thay đổi
- Không cần tự tính tay ở mỗi component
- Đảm bảo logic tính toán duy nhất, không lặp code

---

## **CÂUU 🔟 - CartPage Logic (CartPage.jsx)**

**Code hướng dẫn:**

```jsx
import { useEffect } from "react";
import { useRecoilState, useRecoilValue } from "recoil";
import { cartState, cartTotalState } from "../store/atoms";

export default function CartPage() {
  // ✅ useRecoilState để đọc và ghi items
  const [items, setItems] = useRecoilState(cartState);

  // ✅ useRecoilValue để đọc tổng tiền (selector)
  const total = useRecoilValue(cartTotalState);

  // ✅ Hàm xóa 1 item
  const removeItem = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  // ✅ Hàm cập nhật số lượng
  const updateQuantity = (id, quantity) => {
    if (quantity <= 0) {
      // Nếu quantity <= 0 -> xóa item
      removeItem(id);
    } else {
      // Ngược lại -> update quantity
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, quantity } : item)),
      );
    }
  };

  // ✅ Hàm xóa toàn bộ giỏ hàng
  const clearAll = () => {
    if (window.confirm("Bạn có chắc muốn xóa toàn bộ giỏ hàng?")) {
      setItems([]);
    }
  };

  // ============================================================
  // TODO CÂUU 10: localStorage integration
  // ============================================================

  // ✅ useEffect 1: Load từ localStorage khi mount
  useEffect(() => {
    const savedCart = localStorage.getItem("cart-items");
    if (savedCart) {
      try {
        const parsed = JSON.parse(savedCart);
        setItems(parsed);
      } catch (error) {
        console.error("Lỗi khi đọc localStorage:", error);
      }
    }
  }, []); // ✅ Chỉ chạy lần mount: []

  // ✅ useEffect 2: Lưu vào localStorage mỗi khi items thay đổi
  useEffect(() => {
    localStorage.setItem("cart-items", JSON.stringify(items));
  }, [items]); // ✅ Chạy lại mỗi khi items thay đổi

  const formatPrice = (p) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(p);

  return (
    <div>
      <h1 className="page-title">🛒 Giỏ hàng của bạn</h1>

      {items.length === 0 ? (
        <div className="empty">🛍️ Giỏ hàng đang trống</div>
      ) : (
        <>
          <table className="cart-table">
            <thead>
              <tr>
                <th>Khóa học</th>
                <th>Đơn giá</th>
                <th>Số lượng</th>
                <th>Thành tiền</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 12 }}
                    >
                      <img src={item.image} alt={item.title} />
                      <span>{item.title}</span>
                    </div>
                  </td>
                  <td>{formatPrice(item.price)}</td>
                  <td>
                    <div className="qty-control">
                      {/* ✅ Nút giảm số lượng */}
                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity - 1)
                        }
                      >
                        -
                      </button>
                      <span>{item.quantity}</span>
                      {/* ✅ Nút tăng số lượng */}
                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity + 1)
                        }
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td>
                    <b>{formatPrice(item.price * item.quantity)}</b>
                  </td>
                  <td>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => removeItem(item.id)}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="cart-summary">
            <button className="btn btn-outline" onClick={clearAll}>
              🗑️ Xóa toàn bộ
            </button>
            <div>
              Tổng cộng: <span className="total">{formatPrice(total)}</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
```

---

## **CÂUU 1️⃣1️⃣ - useReducer (AddCoursePage.jsx)**

**Code hướng dẫn:**

```jsx
import { useReducer, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { mockApi } from '../api/mockApi'

// ✅ Định nghĩa initialState
const initialState = {
  title: '',
  instructor: '',
  price: '',
  level: 'Cơ bản',
  description: '',
  errors: {},
  submitting: false
}

// ✅ Định nghĩa reducer function
function formReducer(state, action) {
  switch (action.type) {
    // ✅ Action 1: Cập nhật field
    case 'CHANGE_FIELD':
      return {
        ...state,
        [action.field]: action.value
      }

    // ✅ Action 2: Set errors
    case 'SET_ERRORS':
      return {
        ...state,
        errors: action.errors
      }

    // ✅ Action 3: Bắt đầu submit
    case 'SUBMIT_START':
      return {
        ...state,
        submitting: true,
        errors: {}
      }

    // ✅ Action 4: Submit thành công
    case 'SUBMIT_SUCCESS':
      return initialState // ✅ Reset form

    // ✅ Action 5: Submit thất bại
    case 'SUBMIT_FAIL':
      return {
        ...state,
        submitting: false
      }

    default:
      return state
  }
}

export default function AddCoursePage() {
  // ✅ Khởi tạo state với reducer
  const [state, dispatch] = useReducer(formReducer, initialState)
  const navigate = useNavigate()

  // ✅ Câu 12: useRef cho title input
  const titleInputRef = useRef(null)

  // ✅ Hàm validate
  const validateForm = () => {
    const newErrors = {}

    // Validate title
    if (!state.title.trim()) {
      newErrors.title = 'Tên khóa học không được rỗng'
    }

    // Validate instructor
    if (!state.instructor.trim()) {
      newErrors.instructor = 'Vui lòng nhập tên giảng viên'
    }

    // Validate price
    const priceNum = Number(state.price)
    if (!state.price || priceNum <= 0) {
      newErrors.price = 'Giá phải lớn hơn 0'
    }

    return newErrors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    // ✅ Step 1: Validate
    const newErrors = validateForm()

    if (Object.keys(newErrors).length > 0) {
      // ✅ Có lỗi: set errors và focus vào input lỗi đầu tiên
      dispatch({ type: 'SET_ERRORS', errors: newErrors })
      // Focus vào title input nếu lỗi ở title
      if (newErrors.title) {
        titleInputRef.current?.focus()
      }
      return
    }

    // ✅ Step 2: Không có lỗi, bắt đầu submit
    dispatch({ type: 'SUBMIT_START' })

    try {
      // ✅ Step 3: Gọi API
      await mockApi.createCourse({
        title: state.title,
        instructor: state.instructor,
        price: Number(state.price),
        level: state.level,
        description: state.description
      })

      // ✅ Step 4: Submit thành công
      dispatch({ type: 'SUBMIT_SUCCESS' })
      alert('✅ Thêm khóa học thành công!')
      navigate('/courses')
    } catch (error) {
      // ✅ Submit thất bại
      dispatch({ type: 'SUBMIT_FAIL' })
      alert('❌ Lỗi: ' + error.message)
    }
  }

  return (
    <div>
      <h1 className="page-title">➕ Thêm khóa học mới</h1>
      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Tên khóa học *</label>
          <input
            ref={titleInputRef} {/* ✅ Câu 12: Gắn ref */}
            type="text"
            value={state.title}
            onChange={(e) => dispatch({
              type: 'CHANGE_FIELD',
              field: 'title',
              value: e.target.value
            })}
            placeholder="VD: ReactJS từ cơ bản"
          />
          {state.errors.title && <div className="error">{state.errors.title}</div>}
        </div>

        <div className="form-group">
          <label>Giảng viên *</label>
          <input
            type="text"
            value={state.instructor}
            onChange={(e) => dispatch({
              type: 'CHANGE_FIELD',
              field: 'instructor',
              value: e.target.value
            })}
            placeholder="VD: Nguyễn Văn A"
          />
          {state.errors.instructor && (
            <div className="error">{state.errors.instructor}</div>
          )}
        </div>

        <div className="form-group">
          <label>Giá (VNĐ) *</label>
          <input
            type="number"
            value={state.price}
            onChange={(e) => dispatch({
              type: 'CHANGE_FIELD',
              field: 'price',
              value: e.target.value
            })}
            placeholder="VD: 500000"
          />
          {state.errors.price && <div className="error">{state.errors.price}</div>}
        </div>

        <div className="form-group">
          <label>Trình độ</label>
          <select
            value={state.level}
            onChange={(e) => dispatch({
              type: 'CHANGE_FIELD',
              field: 'level',
              value: e.target.value
            })}
          >
            <option value="Cơ bản">Cơ bản</option>
            <option value="Trung bình">Trung bình</option>
            <option value="Nâng cao">Nâng cao</option>
          </select>
        </div>

        <div className="form-group">
          <label>Mô tả</label>
          <textarea
            rows={4}
            value={state.description}
            onChange={(e) => dispatch({
              type: 'CHANGE_FIELD',
              field: 'description',
              value: e.target.value
            })}
            placeholder="Mô tả khóa học..."
          />
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => navigate('/courses')}
          >
            Hủy
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={state.submitting}
          >
            {state.submitting ? 'Đang lưu...' : 'Lưu khóa học'}
          </button>
        </div>
      </form>
    </div>
  )
}
```

---

## **TỔNG KẾT**

| Câu | Khái niệm            | File                | Mục đích                     |
| --- | -------------------- | ------------------- | ---------------------------- |
| 1   | useState + useEffect | CourseListPage      | Fetch dữ liệu từ API         |
| 2   | useState filter      | CourseListPage      | Quản lý search & filter      |
| 3   | useMemo              | CourseListPage      | Tối ưu filter & sort         |
| 4   | useCallback + Recoil | CourseListPage      | Thêm vào giỏ hàng            |
| 5   | Component & Props    | CourseListPage      | CourseCard component         |
| 6   | Custom Hook          | useFetch.js         | Tái sử dụng logic fetch      |
| 6   | React Router         | CourseDetailPage    | Lấy ID từ URL                |
| 7   | Recoil Atom          | atoms.js, LoginPage | Quản lý user global          |
| 8   | Recoil Atom          | atoms.js, App.jsx   | Quản lý cart global          |
| 9   | Recoil Selector      | atoms.js, CartPage  | Tính tổng tiền tự động       |
| 10  | localStorage         | CartPage            | Lưu giỏ hàng vào trình duyệt |
| 11  | useReducer           | AddCoursePage       | Form state phức tạp          |
| 12  | useRef               | AddCoursePage       | Focus input khi lỗi          |

---

## **💡 Tips Học Tập**

1. **Bắt đầu từ Câu 1-2**: Hiểu cơ bản useState + useEffect
2. **Câu 3**: Hiểu cách optimize với useMemo
3. **Câu 4-5**: Tính năng thêm vào giỏ
4. **Câu 6**: Custom hook nâng cao
5. **Câu 7-9**: Recoil (global state)
6. **Câu 10**: localStorage (persistence)
7. **Câu 11-12**: Form handling advanced (useReducer + useRef)

**Good luck! 🚀**
