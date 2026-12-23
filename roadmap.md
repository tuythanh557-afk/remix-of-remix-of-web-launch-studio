# Lộ trình

- [x] Nâng độ khó cả 10 câu bằng đối chiếu nhiều dấu vết và giới hạn chứng cứ; thêm bốn lựa chọn nhiễu, giữ luật điểm/thời gian. 100 kiểm thử đạt, sáu OC giữ đường thắng; ván thử máy tính/điện thoại thắng 100/100, không tràn ngang hoặc lỗi trang; đã xóa đúng lượt thử.

- [x] Viết lại 29 lựa chọn theo hướng nửa nửa, mơ hồ và khó đoán hơn; 85 kiểm thử đạt, giữ đường thắng của cả sáu OC; ván thử điện thoại thắng 85/100, không tràn ngang hoặc lỗi trang.

- [x] Rà soát web ngày 20/12: 82 kiểm thử đạt; chơi thắng/thua, tải lại và Bảng Vàng đúng; không tràn ngang tại 360/820/1280px; nhạc và ảnh bìa hoạt động trên Lovable và Vercel.
- [x] Sửa lỗi mất mạng khi mở lại lượt: giữ nguyên mã lượt, hiện nút thử lại; xác minh mạng hồi phục tiếp tục đúng lượt đang chơi. Cảnh báo thuộc tính do trình chỉnh sửa chèn vào thẻ html không tái hiện trên hai trang công khai; không che cảnh báo toàn ứng dụng.
- [ ] Triển khai bản sửa tiếp tục lượt lên Vercel; chờ chủ dự án triển khai lại hoặc quyền triển khai Vercel.

- [x] Rà soát toàn bộ yêu cầu; 80 kiểm thử đạt, chơi ván thắng/thua và tải lại đúng; sửa đường dẫn nhạc/ảnh bìa, ghi kết quả trong docs/kiem-tra-hoan-tat.md.
- [x] Kiểm tra lại Vercel ngày 20/12: ảnh bìa trả 200, nhạc phát thật, Bảng Vàng tải được.

- [x] Rà soát plot và đường thắng của đủ sáu OC; cân bằng cưỡng chế, thời gian sinh tồn cho ván mới, giữ nguyên lượt cũ.
- [x] Kiểm thử 96 tổ hợp mật lệnh/cứu của sáu OC; toàn bộ 72 kiểm thử đạt; chơi trọn ván thắng qua giao diện, tải lại giữ kết quả; đã xóa lượt thử.

- [x] Đối chiếu phần chơi chính với toàn bộ tài liệu gốc: nhân vật, câu hỏi, vật chứng, bẫy, chấm điểm, kết thúc và Bảng Vàng.
- [x] Bổ sung bối cảnh, biên bản, dòng thời gian và vật chứng đầy đủ; giữ nguyên nội dung mẫu tại `/xem-thu`.
- [x] Chơi thử lại luồng chính và kiểm tra nội dung mới trên giao diện.
- [x] Lưu nguyên vẹn tài liệu gốc trong `docs/` để các bản sao dự án giữ được nguồn thiết kế.
- [x] Thêm nhạc nền lặp lại đoạn 1:08–1:40 và nút bật/tắt; đã thử phát nhạc thật, lặp, chuyển màn và tắt trên máy tính cùng hai kích thước điện thoại.
- [x] Thêm hiệu ứng nhẹ khi vào màn, trải thẻ, mở thân phận và xem hồ sơ; kiểm tra điện thoại, máy tính và chế độ giảm chuyển động.

- [x] Câu 2 và Câu 4 chọn một đáp án cưỡng chế ngẫu nhiên mỗi ván, lưu ổn định; đáp án khác vô hiệu với mọi nhân vật.
- [x] Thêm 15% được cứu khi đáp án cưỡng chế gây tử vong; vẫn phải phá án đúng để thắng.

- [x] Kiểm thử luật cưỡng chế, chống đổi kết quả khi tải lại và thao tác trên màn chơi; 37 kiểm thử đạt, đã thử nhánh được cứu và tử vong trên điện thoại/máy tính, xóa hai lượt thử.

- [x] Hoàn tất kiểm tra và lưu bộ phông nhúng: 28 tệp WOFF2 hợp lệ, đủ ba họ phông và tám tổ hợp kiểu chữ trên năm màn ở ba kích thước.
- [x] Kiểm tra trang Vercel hiện tại: tám tổ hợp kiểu chữ tải thành công, không còn lỗi tài nguyên phông; trang chính không tràn trên điện thoại, máy tính bảng và máy tính.

- [x] Tái hiện lỗi vào chơi trên Vercel: thiếu cấu hình máy chủ kết nối dữ liệu; bản xem trước tạo lượt chơi thành công.
- [x] Chuẩn bị hướng dẫn cấu hình Vercel và dọn đúng hai lượt chơi thử của lần kiểm tra này.
- [x] Vercel đã tới dịch vụ dữ liệu riêng; thử vào chơi xác nhận lỗi mới là thiếu bảng public.game_sessions.
- [x] Chuẩn bị cấu trúc dữ liệu riêng khớp 24 cột, chỉ mục và quyền riêng tư; chọn đúng môi trường chạy Vercel; 37 kiểm thử đạt, không thay luật hoặc dữ liệu Cloud.
- [x] Tạo bảng riêng tư đủ 24 cột và ba chỉ mục trong dự án riêng đã xác nhận; RLS bật, không policy, trình duyệt không có quyền đọc.
- [x] Kiểm tra Vercel vào màn chơi và tải lại tiếp tục cùng lượt, không còn lỗi mất kết nối; xóa đúng lượt thử vừa tạo.
- [x] Không nhập hai lượt thử cũ theo lựa chọn 1 của chủ dự án; không xóa hoặc thay đổi dữ liệu đang có.
- [x] Chuẩn bị hướng dẫn tạo dự án riêng từng bước theo yêu cầu của chủ dự án.
- [x] Kiểm tra lỗi cửa sổ cấp quyền: kết nối vẫn liệt kê được dự án riêng; không cần gửi lại khóa bí mật.
- [x] Chủ dự án xác nhận đúng dự án riêng; tạo bảng qua kết nối đã cấp quyền và xác nhận Vercel đọc/ghi thành công.
