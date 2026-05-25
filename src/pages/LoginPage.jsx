import { useState } from 'react'
import { useRecoilState } from 'recoil'
import { userState } from '../store/atoms'
// import { useRecoilState } from 'recoil'
// import { userState } from '../store/atoms'

export default function LoginPage() {
  // ============================================================
  // TODO (Câu 7 - Recoil cho User):
  // (a) Dùng useRecoilState với atom userState
  //     const [user, setUser] = useRecoilState(userState)
  //
  // (b) Khi user đã đăng nhập (user !== null):
  //     - Hiển thị "Xin chào, <username>!"
  //     - Hiển thị thời gian đăng nhập
  //     - Có nút "Đăng xuất" -> setUser(null)
  //
  // (c) Khi chưa đăng nhập:
  //     - Hiển thị form (đã có sẵn bên dưới)
  //     - Khi submit: nếu username và password không rỗng
  //       -> setUser({ username, loginTime: new Date().toLocaleString('vi-VN') })
  //       -> nếu rỗng: hiển thị lỗi
  // ============================================================

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [user ,setUser] = useRecoilState(userState);

  const handleLogin = (e) => {
    e.preventDefault()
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
          <div style={{ textAlign: 'center' }}>
            <h2>👋 Xin chào!</h2>
            {/* TODO: Hiển thị thông tin user và nút Đăng xuất */}
            <p><b>{user.username}</b></p>
            <p><b>Đăng nhập lúc:{user.loginTime}</b></p>
            <button
              className='btn btn-danger'
              onClick={() => setUser(null)}
            >
              🚪 Đăng xuất
            </button>

          </div>
        ) : (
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
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Đăng nhập
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
