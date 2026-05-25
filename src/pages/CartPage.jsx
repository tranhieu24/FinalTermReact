import { useEffect } from 'react'
import { useRecoilState, useRecoilValue } from 'recoil'
import { cartState, cartTotalState } from '../store/atoms'

export default function CartPage() {
  // ============================================================
  // TODO (Câu 8 - Recoil cho giỏ hàng):
  // - Dùng useRecoilState(cartState) để lấy [items, setItems]
  // - Cài đặt 3 hành động:
  //   + removeItem(id):           setItems(prev => prev.filter(...))
  //   + updateQuantity(id, q):    nếu q <= 0 -> xóa; ngược lại update item đó
  //   + clearAll():               setItems([])
  // ============================================================
  const [items, setItems] = useRecoilState(cartState)

  // ============================================================
  // TODO (Câu 9 - Recoil Selector):
  // Dùng useRecoilValue(cartTotalState) để lấy tổng tiền (selector đã viết ở atoms.js).
  // KHÔNG được tự dùng items.reduce() trong CartPage này.
  // ============================================================
  const total = useRecoilValue(cartTotalState)

  const removeItem = (id) => {
    setItems(prev => prev.filter(i => i.id !== id))
  }

  const updateQuantity = (id, q) => {
    setItems(prev => {
      if (q <= 0) return prev.filter(i => i.id !== id)
      return prev.map(i => i.id === id ? { ...i, quantity: q } : i)
    })
  }

  const clearAll = () => setItems([])


  // Restore from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem('cart-items')
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) setItems(parsed)
      }
    } catch (e) {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Persist to localStorage when items change
  useEffect(() => {
    try {
      localStorage.setItem('cart-items', JSON.stringify(items))
    } catch (e) {}
  }, [items])

  const formatPrice = (p) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p)

  return (
    <div>
      <h1 className="page-title">🛒 Giỏ hàng của bạn</h1>

      {items.length === 0 ? (
        <div className="empty">
          🛍️ Giỏ hàng đang trống
          <p style={{ marginTop: 8, fontSize: 14 }}>Hãy thêm khóa học vào giỏ nhé!</p>
        </div>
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
              {items.map(item => (
                <tr key={item.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <img src={item.image} alt={item.title} />
                      <span>{item.title}</span>
                    </div>
                  </td>
                  <td>{formatPrice(item.price)}</td>
                  <td>
                    <div className="qty-control">
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>-</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                    </div>
                  </td>
                  <td><b>{formatPrice(item.price * item.quantity)}</b></td>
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
  )
}
