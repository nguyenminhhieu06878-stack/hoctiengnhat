# Thông tin đăng nhập

## Cách sử dụng

Bạn có 2 cách để đăng nhập vào ứng dụng:

### 1. Đăng ký tài khoản mới
- Truy cập trang đăng ký: http://localhost:3000/register
- Điền thông tin:
  - Họ và tên: Tên của bạn
  - Email: email@example.com
  - Mật khẩu: Tối thiểu 6 ký tự
  - Xác nhận mật khẩu: Nhập lại mật khẩu
- Nhấn "Đăng ký"
- Hệ thống sẽ tự động đăng nhập sau khi đăng ký thành công

### 2. Sử dụng tài khoản demo (nếu đã có trong database)
Nếu bạn đã có tài khoản trong MongoDB, hãy sử dụng email và mật khẩu đó để đăng nhập.

## Lưu ý
- Mật khẩu được mã hóa bằng bcrypt
- Thông tin user được lưu trong localStorage
- Phải đăng nhập mới có thể sử dụng các tính năng của ứng dụng
- Logout sẽ xóa thông tin và redirect về trang login

## Kiểm tra MongoDB
Để xem các user đã có trong database:
```javascript
// Trong MongoDB Compass hoặc mongosh
use hanabira_db
db.users.find({}, { password: 0 })
```

## Tạo user demo bằng API
Bạn có thể dùng Postman hoặc curl để tạo user:

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Demo User",
    "email": "demo@example.com",
    "password": "123456"
  }'
```

Sau đó đăng nhập với:
- Email: demo@example.com
- Password: 123456
