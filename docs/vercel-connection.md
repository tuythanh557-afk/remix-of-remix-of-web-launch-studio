# Kết nối trò chơi trên Vercel

## Kết quả kiểm tra

- Trang tải được và đủ bộ phông, nhưng bấm **Trải Chiếu Phá Án** thất bại.
- Phản hồi máy chủ xác nhận thiếu `SUPABASE_URL` và `SUPABASE_SERVICE_ROLE_KEY`.
- Bản xem trước của Lovable tạo lượt chơi thành công. Đây là lỗi cấu hình nơi triển khai, không phải lỗi mạng của người chơi hay bộ phông.

## Những gì cần cho bản Vercel

1. Một dịch vụ dữ liệu riêng tương thích với phần trò chơi hiện tại. Không thể lấy khóa riêng của Lovable Cloud để chuyển sang Vercel.
2. Bảng `public.game_sessions` phải có đầy đủ cột, giá trị mặc định và chỉ mục như bản hiện tại; giữ bảng riêng tư, không cho trình duyệt đọc trực tiếp. Không chỉ tạo bảng từ CSV vì sẽ thiếu cấu hình.
3. Trong Vercel → Settings → Environment Variables, thiết lập các giá trị do dịch vụ riêng cấp:

   | Tên | Phạm vi |
   | --- | --- |
   | `SUPABASE_URL` | Máy chủ: địa chỉ dịch vụ riêng |
   | `SUPABASE_SERVICE_ROLE_KEY` | Máy chủ: khóa riêng có quyền xử lý phiên chơi |
   | `SUPABASE_PUBLISHABLE_KEY` | Máy chủ: khóa công khai của cùng dịch vụ |
   | `VITE_SUPABASE_URL` | Trình duyệt: địa chỉ công khai của cùng dịch vụ |
   | `VITE_SUPABASE_PUBLISHABLE_KEY` | Trình duyệt: khóa công khai của cùng dịch vụ |

   Không thêm `VITE_` vào tên khóa riêng; không gửi khóa riêng trong chat, không lưu vào mã nguồn. Không dùng khóa công khai thay cho khóa riêng: bảng phiên chơi chứa phe ẩn và đáp án.
4. Áp dụng cấu hình cho Production và Preview nếu dùng cả hai, rồi triển khai lại Vercel.
5. Nhập dữ liệu cũ trong công cụ quản lý riêng của dịch vụ, giữ nguyên mã khách; không gửi dữ liệu chứa mã truy cập sang dịch vụ khác trước khi chủ dự án cho phép.
6. Kiểm tra một lượt thật: khởi ấn → rút thẻ → trải chiếu → chọn và xác nhận đáp án → tải lại giữ phiên → xem kết quả và Bảng Vàng.

## Trạng thái

Chủ dự án đã chọn giữ Vercel. Chưa kết nối hay chuyển dữ liệu: đang chờ thông tin dịch vụ riêng và cấu hình trong Vercel. Chưa xác nhận trò chơi trên Vercel đã được sửa.