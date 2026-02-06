# 🚀 Hướng Dẫn Hoàn Thiện Setup (3 Bước)

## Bạn Cần Làm Gì?

Bạn chỉ cần tạo **1 user account** trong Supabase, sau đó có thể dùng ngay!

---

## 📝 Bước 1: Tạo Admin User (1 phút)

### Cách Dễ Nhất - Dùng Dashboard Supabase:

1. **Mở Supabase Dashboard**
   ```
   https://app.supabase.com
   ```

2. **Chọn project của bạn** từ danh sách

3. **Vào Authentication > Users**
   - Click **Authentication** ở sidebar
   - Click tab **Users**

4. **Tạo user mới**
   - Click nút **"Create new user"**
   - **Email**: `admin@example.com`
   - **Password**: `thuky@2026`
   - ✅ **Tích "Auto confirm user"**
   - Click **"Create user"**

**Xong! User đã được tạo.**

---

## 🔑 Bước 2: Đăng Nhập Vào App

1. **Mở app**: http://localhost:3000
2. **Nhập thông tin**:
   - Tên: `admin` (hoặc `admin@example.com`)
   - Mật khẩu: `thuky@2026`
3. **Click "Đăng Nhập"**

**✅ Bạn đã vào dashboard!**

---

## 💾 Bước 3: Bắt Đầu Sử Dụng

Giờ bạn có thể:
- ✅ Tạo các danh mục (Công việc, Học tập, Cá nhân, v.v.)
- ✅ Thêm tài khoản với các màu khác nhau
- ✅ Mở rộng xem thông tin đăng nhập
- ✅ Tất cả đều **tự động lưu** vào Supabase (autosave)

---

## ⚙️ Cài Đặt Môi Trường (Tuỳ Chọn)

Nếu bạn muốn setup biến môi trường, tạo `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

Lấy giá trị từ: Supabase Dashboard > Settings > API

---

## 🆘 Nếu Gặp Lỗi

### Lỗi: "Invalid login credentials"
→ Bạn chưa tạo user `admin@example.com` trong Supabase
→ Xem lại **Bước 1** ở trên

### Lỗi: "User already exists"
→ User đã tồn tại, bạn có thể dùng luôn
→ Thử đăng nhập lại

### Lỗi: "Invalid email"
→ Đảm bảo đúng: `admin@example.com`
→ Không dùng `admin` hay các biến thể khác

---

## ✅ Danh Sách Kiểm Tra

- [ ] Tạo user `admin@example.com` trong Supabase
- [ ] Tích "Auto confirm user"
- [ ] Đăng nhập với `admin` / `thuky@2026`
- [ ] Vào được dashboard
- [ ] Thấy "Đã lưu ✓" khi chỉnh sửa (autosave)

---

## 📞 Cần Giúp?

Xem file: **CREATE_ADMIN_USER.md** để chi tiết hơn

---

**Chúc bạn sử dụng vui vẻ!** 🎉
