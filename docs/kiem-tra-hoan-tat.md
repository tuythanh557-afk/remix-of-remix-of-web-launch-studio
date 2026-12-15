# Rà soát yêu cầu — 15/12/2026

## Đã có và kiểm tra đạt

- Phần chơi chính có bối cảnh, hồ sơ ngỗ tác, dòng thời gian, sáu OC, tám vật chứng, nhân chứng, năm câu lớn và năm câu sinh tồn; tài liệu gốc còn nguyên trong dự án.
- Sáu thẻ úp kín, xáo vị trí ngẫu nhiên trước khi chọn; không hiện thân phận trên mặt sau.
- Cả sáu OC có đường thắng: kiểm thử 96 tổ hợp mật lệnh/cứu; lựa chọn bắt buộc gây hiểm cảnh ở ván mới chỉ gây thương nếu không được cứu. Ván cũ giữ nguyên luật.
- Cưỡng chế Câu 2/4 ngẫu nhiên, đáp án khác vô hiệu, 15% cứu nguyên vẹn; đồng hồ theo máy chủ, tải lại không đổi kết quả.
- Lý do thua ngắn gọn, không trả mô tả chết gốc hoặc đáp án thất bại.
- Ba họ phông đúng bộ chủ dự án, không cần tải phông từ Lovable khi chạy Vercel.
- Màn chơi và đồng hồ không tràn ngang tại 360×640, 820×1180, 1146×674; có trang xem thử dùng nội dung mẫu, noindex.
- Nhạc chỉ phát khi bấm, đoạn điệp khúc 32 giây, có nút tắt; hiệu ứng nhẹ và hỗ trợ giảm chuyển động.
- Bảng Vàng, lưu tiến độ, giới hạn tạo lượt và lọc lượt quá nhanh đã có.

## Kiểm chứng lần này

- 80 kiểm thử đạt trên bảy tệp; gồm luật, cân bằng, thẻ, cưỡng chế, nhạc và đường dẫn tài nguyên.
- Bản xem trước: chơi trọn ván thắng 100 điểm hạng S, tải lại vẫn thắng; kiểm tra bản ghi lưu đúng.
- Bản xem trước trên điện thoại: cố ý chọn nguy hiểm, hiện “Trúng độc.”, không hiện mô tả plot gốc; tải lại giữ lý do, Bảng Vàng đọc lại đúng lượt.
- Không có lỗi JavaScript trong các luồng vừa thử; kiểm tra tự động sau sửa báo build OK.
- Bảng trên Cloud bật RLS và không có policy cho trình duyệt. Dù vai trò có quyền cấp bảng, RLS không có policy vẫn chặn truy cập trực tiếp. Đây không phải xác nhận lại bảng riêng của Vercel.

## Lỗi tìm thấy và bản sửa

- Vercel hiện trả 404 cho nhạc và ảnh bìa vì dùng đường dẫn `/__l5e` cùng tên miền Vercel.
- Đã sửa hai nơi dùng tài nguyên để lấy URL tuyệt đối từ nơi công khai hiện đang phục vụ chính các tài nguyên đó; không tải lên dịch vụ mới, không thay nội dung.
- Đã kiểm tra ảnh trả 200 với đúng kiểu JPEG và nhạc phát thật đủ 32 giây trong bản xem trước. Bản sửa cần triển khai lại lên Vercel; chưa xác nhận sau triển khai.
- Vercel hiện đã hiển thị nội dung luật cân bằng mới; lần này chưa tạo lượt mới trên Vercel vì không có kết nối quản lý dữ liệu riêng để dọn lượt thử an toàn.

## Chưa hoàn tất hoặc chưa thể xác nhận

1. Hai lượt CSV cũ, giữ nguyên mã khách: chưa có xác nhận đã nhập; kết nối hiện tại không cung cấp phương thức nhập tệp kín hoặc quyền kiểm tra bảng riêng. Không thay đổi tệp gốc hay mã khách.
2. Triển khai bản sửa nhạc/ảnh bìa lên Vercel: chờ quyền triển khai Vercel hoặc người sở hữu triển khai lại.
3. Chưa kiểm tra trên điện thoại vật lý hoặc xem ảnh chia sẻ thực tế trong Facebook/Zalo.
4. Trạng thái chuyển workspace và tài khoản/quỹ tín dụng cụ thể không có công cụ xác nhận hiện hành trong lượt rà soát này; không dùng số dư hay vai trò trong các trả lời cũ làm bằng chứng. Tín dụng tính theo workspace chứa dự án, không theo người gửi tin nhắn.
5. Kết quả quét bảo mật hiện có không ghi nhận phát hiện nhưng một số đã cũ; không coi đây là chứng nhận toàn bộ ứng dụng hoặc dịch vụ dữ liệu riêng không có lỗi bảo mật.

## Khác tài liệu có chủ đích

- Các lệnh nội bộ thay cho URL `/api/session/...` ghi trong tài liệu, giữ chức năng tương đương.
- Thời gian Câu 4.1 và hậu quả cưỡng chế ở ván mới đã đổi theo yêu cầu cân bằng sau này; không phải thiếu triển khai tài liệu gốc.
- Tên lớn ở màn mở đầu vẫn khác tên trên thanh đầu trang: yêu cầu đổi tên trước đây chỉ nhắm đúng thanh đầu trang, không phải toàn bộ nội dung.