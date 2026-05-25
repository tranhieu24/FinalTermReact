import { useState, useEffect } from 'react'

// ============================================================
// TODO (Câu 6 - Custom Hook):
// Viết custom hook `useFetch` nhận:
//   - asyncFn: hàm async trả về { data: ... }
//   - deps: mảng dependencies (giống như useEffect)
//
// Trả về: { data, loading, error }
//
// Hành vi:
// - Khi component mount hoặc deps thay đổi:
//   + Set loading = true, error = null
//   + Gọi asyncFn(), nhận response, set data = response.data
//   + Nếu lỗi: set error = err.message
//   + Cuối cùng set loading = false
//
// Gợi ý: dùng useState cho data/loading/error,
//        useEffect với deps để chạy lại khi deps thay đổi.
// ============================================================

export function useFetch(asyncFn, deps = []) {
  const [data , setData] = useState(null);
  const [loading , setLoading] = useState(false);
  const [error , setError] = useState(null);

  useEffect(() => {
    // Set loading = true trước khi call API
    setLoading(true);
    setError(null);

    // Gọi hàm async
    asyncFn()
      .then((response) => {
        // Lưu dữ liệu
        setData(response.data);
      })
      .catch((err) => {
        // Lưu lỗi
        setError(err.message || "Có lỗi xảy ra");
      })
      .finally(() => {
        // Kết thúc loading
        setLoading(false);
      });
  }, deps);

  return { data, loading, error };
}
