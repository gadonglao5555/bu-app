# SKHOE — ứng dụng tập luyện (bản thử PWA)

Bản thử (prototype) chạy trên trình duyệt, tối ưu Samsung Galaxy Note 9 + Chrome.

- Đếm rep bằng camera trước + AI nhận diện tư thế (MediaPipe Pose Landmarker, chạy hoàn toàn trên máy): chống đẩy, squat, gập bụng, hít xà, treo xà; chấm lỗi tư thế.
- Gym: thư viện bài tập, giáo án có nguồn, hẹn giờ nghỉ, kỷ lục.
- Chạy bộ GPS, nhập chỉ số đồng hồ Huawei (tay hoặc GPX/TCX).
- Tổng kết ngày/tuần/tháng/quý/năm bằng biểu đồ cột.
- Dữ liệu chỉ ở trên máy, mã hoá AES-256-GCM (khoá từ PIN qua PBKDF2-SHA256 600.000 vòng); mở khoá vân tay bằng WebAuthn; sao lưu bằng tệp mã hoá.

Kho này không chứa dữ liệu người dùng. Mô hình MediaPipe (Apache-2.0, Google) được nhúng trong `pose_model.js`.
