# I-KHOE — ứng dụng tập luyện (bản thử PWA)

Bản thử (prototype) chạy trên trình duyệt, tối ưu Samsung Galaxy Note 9 + Chrome.

- Chống đẩy: đếm bằng khoảng cách từ mặt tới camera trước (MediaPipe Face Detector); tuỳ chọn AI chấm kỹ thuật.
- Hít xà, treo xà: AI nhận diện tư thế (MediaPipe Pose Landmarker). Tất cả chạy trên máy.
- RPE (`rpe.js`), AI nhận xét hôm nay và bộ nhớ AI (`coach.js`: app tính số, AI chỉ chèn mã số liệu), ô câu truyền động lực (`quotes.js`: 20 câu có nguồn, 10 câu tự viết, câu tự ghi âm).
- Màn chính 6 ô: Hôm nay, Thở, Vận động, Chỉ số cơ thể, Dinh dưỡng, Ghi chú (`ikhoe.js`). Mục tiêu ngày gợi ý theo buổi hôm qua; mọi bài đều nhập tay được.
- Thở: 4 thì, Wim Hof, cộng hưởng, thở bụng, thiền hẹn giờ có chuông; mỗi bài có hướng dẫn kèm nguồn.
- Gym: thư viện bài tập, giáo án có nguồn, hẹn giờ nghỉ, kỷ lục.
- Chạy bộ GPS, nhập chỉ số đồng hồ Huawei (tay hoặc GPX/TCX).
- Tổng kết ngày/tuần/tháng/quý/năm bằng biểu đồ cột; lịch sử chia theo từng ngày, tổng kết tuần/tháng/quý/năm so giữa các bộ môn.
- Dữ liệu chỉ ở trên máy, mã hoá AES-256-GCM (khoá từ PIN qua PBKDF2-SHA256 600.000 vòng); mở khoá vân tay bằng WebAuthn; sao lưu bằng tệp mã hoá.

Kho này không chứa dữ liệu người dùng. Mô hình MediaPipe (Apache-2.0, Google) được nhúng trong `pose_model.js` và `face_model.js`.

Bản cài riêng của chủ app ghép thêm bộ bài thở có giọng dẫn qua biến môi trường `IKHOE_XI` lúc build; phần đó không nằm trong kho này.
