# Rà soát plot và cân bằng sáu OC

## Kết luận

Cả sáu OC đều có đường thắng bằng suy luận. Vấn đề trước đây không phải thiếu
đáp án thắng: bốn OC có thể bị mật lệnh ngẫu nhiên giết chết dù mọi quyết định
tự chọn đều đúng. Câu 4.1 chỉ có 5 giây để đọc ba đáp án dài khiến đường thắng
trên điện thoại khó thực hiện hơn trên lý thuyết.

## Plot được đối chiếu

- Cơ chế độc: quai chén sứt tạo vết thương; Hàn Tinh Thảo ngấm qua da; Dạ Lai
  Hương chỉ là chất xúc tác. Vật chứng A, B và biên bản ngỗ tác có ngay từ đầu.
- Cung Nữ tráo chén để bán; Quý Phi bôi thuốc vốn chỉ định gây hôn mê. Hai hành
  động này không đồng nghĩa người đó đã tráo kịch độc.
- Huyết thư E và hồ sơ G mở trước Câu 3, đủ dữ kiện nhận diện con ruột của
  Thái Hậu và Tể Tướng; mảnh giấy C là nhiễu về phế lập, không chứng minh hạ độc.
- Vỏ lọ F và sổ kiểm tra H mở trước Câu 4, giúp phân biệt người bôi thuốc và
  người tráo độc, đủ thời gian đối chiếu trước khi chốt Câu 5.
- Khi rút Thị Vệ, vụ án dùng nhánh bị gài bẫy: F/H trỏ tới Thái Y. Năm vai
  còn lại dùng nhánh chính: F/H trỏ tới Thị Vệ. Không đổi hung thủ hoặc phe.
- Sinh tồn có phương án an toàn chung: tránh hít độc; giao giấy hẹn cho lính;
  kiểm tra thư các kín đáo; gây tiếng động gọi tuần tra; rút lui kín đáo.
  Bẫy vẫn có hiệu lực nếu người chơi tự chọn sai hoặc bỏ lỡ thời gian.

## Cân bằng ván mới — phiên bản 2

1. Mật lệnh Câu 2/4 vẫn ngẫu nhiên, bắt buộc và không thể đổi khi tải lại.
2. Khi mật lệnh vốn gây chết cho phe của OC: 15% được cứu nguyên vẹn; 85% còn
   lại nhận điểm của đáp án rồi bị trừ 10 điểm, bị thương và tiếp tục. Không
   có lần tung lại; hết giờ vẫn thi hành cùng mật lệnh.
3. Câu 4.1 có 15 giây, đồng nhất với các câu nhỏ khác. Câu lớn vẫn 90 giây.
4. Phải sống đến hết 10 bước, chỉ đúng hung thủ và đạt ít nhất 60/100. Không
   tặng chiến thắng ngẫu nhiên, không bỏ các bẫy tự chọn hoặc bẫy phong thư.
5. Ván đã lưu trước bản này giữ nguyên luật, điểm, mật lệnh và kết quả. Ván
   mới lưu phiên bản trong JSON riêng tư hiện có; không cần đổi cấu trúc bảng.

## Kết quả mô phỏng đường suy luận đúng

| OC | Xác suất thắng cũ | Xác suất thắng mới | Điểm mới min–max |
| --- | ---: | ---: | ---: |
| Thục Quý Phi | 57,5% | 100% | 85–100 |
| Ngự Tiền Thị Vệ | 57,5% | 100% | 85–100 |
| Đại Lý Tự Khanh | 57,5% | 100% | 85–100 |
| Thái Y Viện Phán | 57,5% | 100% | 85–100 |
| Cung Nữ Tổng Quản | 100% | 100% | 95–100 |
| Tể Tướng Quốc Công | 100% | 100% | 95–100 |

Các tỷ lệ trên chỉ là **điều kiện mọi quyết định tự chọn đều đúng**, không phải
tỷ lệ thắng thực tế của người chơi. Cân bằng nhằm loại bỏ thua bất khả kháng,
không đảm bảo người chưa giải được vụ án sẽ thắng. Chưa có đủ dữ liệu người
chơi thực để kết luận tỷ lệ thắng/thua chung.

## Kiểm chứng

- Kiểm tra 16 tổ hợp mật lệnh/cứu của từng OC: 96 đường đều thắng khi suy luận
  và sinh tồn đúng; cả sáu vẫn thắng khi mở một phong thư độc (-15 điểm).
- Kiểm tra chính xác 15 lượt cứu / 85 lượt thương trong 100 lần bốc; timeout
  và gửi lại không đổi kết quả; chọn đáp án khác vẫn vô hiệu.
- Kiểm tra nhánh cũ còn tử vong, thời gian cũ còn 5 giây; sai hung thủ, thiếu
  điểm, chọn bẫy và hết giờ sinh tồn vẫn thua.
- Toàn bộ 72 kiểm thử đạt. Một ván thật qua giao diện: Tể Tướng đạt 100 điểm
  hạng S, tải lại vẫn hiện kết quả thắng; không có lỗi trang. Đã xóa đúng lượt
  thử này, không đổi dữ liệu người chơi.
- Mã đã kiểm tra ở bản xem trước. Vercel cần triển khai bản mã mới; chưa xác
  nhận bản cân bằng trên URL Vercel đang công khai.