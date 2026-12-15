# Kết nối trò chơi trên Vercel

## Kết quả kiểm tra

- Trang tải được và đủ bộ phông, nhưng bấm **Trải Chiếu Phá Án** thất bại.
- Phản hồi máy chủ xác nhận thiếu `SUPABASE_URL` và `SUPABASE_SERVICE_ROLE_KEY`.
- Bản xem trước của Lovable tạo lượt chơi thành công. Đây là lỗi cấu hình nơi triển khai, không phải lỗi mạng của người chơi hay bộ phông.

## Tạo dự án dữ liệu riêng

1. Đăng nhập dịch vụ dữ liệu riêng đã chọn, tạo một dự án mới dành cho trò chơi. Chọn khu vực gần người chơi; lưu mật khẩu ở nơi riêng tư. Kiểm tra hạn mức và chi phí của gói trước khi xác nhận.
2. Đợi dự án sẵn sàng, mở trình soạn thảo SQL **của dự án riêng**, chạy nguyên nội dung `docs/vercel-game-schema.sql`. Không chạy tệp này trên Lovable Cloud. Tệp tạo đủ 24 cột với giá trị mặc định và ba chỉ mục như bản hiện tại; không xóa hay thay thế bảng đã tồn tại.
3. Bảng chỉ cho máy chủ đọc/ghi, bật RLS, không có chính sách cho người chơi đọc trực tiếp. Không mở quyền công khai để chữa lỗi kết nối: bảng có đáp án, phe ẩn và mã truy cập riêng.
4. Lấy Project URL, khóa công khai và khóa riêng của **dự án mới** từ mục cấu hình kết nối/API. Không thể lấy khóa riêng của Lovable Cloud để chuyển sang Vercel. Gửi Project URL nếu cần kiểm tra; không gửi khóa riêng trong chat.

## Cấu hình Vercel

1. Trong Vercel → Settings → Environment Variables, thiết lập các giá trị do dự án riêng cấp:

   | Tên | Phạm vi |
   | --- | --- |
   | `SUPABASE_URL` | Máy chủ: địa chỉ dịch vụ riêng |
   | `SUPABASE_SERVICE_ROLE_KEY` | Máy chủ: khóa riêng có quyền xử lý phiên chơi |
   | `SUPABASE_PUBLISHABLE_KEY` | Máy chủ: khóa công khai của cùng dịch vụ |
   | `VITE_SUPABASE_URL` | Trình duyệt: địa chỉ công khai của cùng dịch vụ |
   | `VITE_SUPABASE_PUBLISHABLE_KEY` | Trình duyệt: khóa công khai của cùng dịch vụ |

   Không thêm `VITE_` vào tên khóa riêng; không gửi khóa riêng trong chat, không lưu vào mã nguồn. Không dùng khóa công khai thay cho khóa riêng: bảng phiên chơi chứa phe ẩn và đáp án.
2. Áp dụng cấu hình cho Production và Preview nếu dùng cả hai. Những biến `VITE_` cần có lúc biên dịch, không chỉ sau khi đã triển khai.
3. Chọn lệnh biên dịch `bun run build` (hoặc `npm run build`), dùng đầu ra máy chủ của Nitro/Vercel; không triển khai riêng thư mục tĩnh như một trang chỉ có giao diện. `vite.config.ts` tự chọn preset `vercel` khi Vercel cung cấp `VERCEL=1`. Không ghi đè đầu ra bằng `dist`.
4. Triển khai lại sau khi cập nhật biến môi trường. Dùng khóa riêng **chỉ ở máy chủ**, không thêm `VITE_` vào tên và không đưa vào kho mã.

## Giữ dữ liệu cũ

- Không gỡ Lovable Cloud và không xóa dữ liệu gốc. Bộ phông, luật chơi và các hàm trò chơi không đổi.
- Nhập `game_sessions.csv` vào bảng vừa tạo bằng công cụ nhập CSV riêng của dịch vụ. Giữ toàn bộ cột, đặc biệt `id`, `guest_token`, `sub_orders`, thời điểm, điểm và kết quả; không phát sinh mã khách mới hay tạo lại phiên.
- CSV đã gửi chứa hai lượt từ bản gốc, không mặc định là bản sao mới nhất của Cloud. Nếu có thêm lượt mới, cần xuất dữ liệu mới nhất trước khi chuyển; không bỏ sót hoặc nhập trùng ID.
- Sau nhập, dùng các câu kiểm tra cuối tệp SQL: RLS phải là `true`, số chính sách là `0`, quyền đọc của `anon` và `authenticated` là `false`, quyền ghi máy chủ là `true`; số lượt phải bằng nguồn đã chọn.
- Lịch sử riêng chỉ hiện khi trình duyệt giữ đúng mã khách. Đổi địa chỉ web không tự chuyển localStorage giữa các tên miền, kể cả khi bảng giữ nguyên mã.

## Kiểm tra sau triển khai

Kiểm tra một lượt thật: khởi ấn → rút thẻ → trải chiếu → chọn và xác nhận đáp án → tải lại giữ phiên → xem kết quả và Bảng Vàng. Kiểm tra không thể đọc bảng trực tiếp bằng khóa công khai, và không có khóa riêng trong nội dung tải về trình duyệt.

## Trạng thái

Đã chuẩn bị cấu trúc dữ liệu riêng và cấu hình mục tiêu Vercel. Chưa tạo dự án riêng, áp dụng cấu trúc, chuyển CSV hay thiết lập khóa trong Vercel vì chưa có quyền truy cập dự án riêng. Không thay đổi dữ liệu Cloud. Chưa xác nhận trò chơi trên Vercel đã được sửa.