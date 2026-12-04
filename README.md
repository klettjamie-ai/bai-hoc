# Bài học

Ứng dụng web riêng tư cho các bài học tiếng Việt cuối tuần. Mọi nội dung bài học trong thư mục `data/` đều được mã hoá (AES-GCM, khoá tạo từ mật khẩu bằng PBKDF2); kho mã này không chứa nội dung đọc được.


Từ mới trong mỗi bài có các liên kết clip YouTube đã chọn sẵn (có mốc thời gian) và nút YouGlish phụ: widget tải khi chạm, tìm clip tiếng Việt. `data/` vẫn chỉ chứa dữ liệu đã mã hoá.

Từ phiên bản 6: thêm các phần Nghe dần, Nói theo (có thể ghi âm, bản ghi chỉ nằm trên máy) và Luyện nói.

Từ phiên bản 8: khoá được lưu trên máy (IndexedDB) nên không cần nhập mật khẩu mỗi lần. Liên kết mở khoá dạng `…/bai-hoc/#k=…` sẽ tự mở khoá rồi xoá phần sau dấu `#` khỏi thanh địa chỉ. Nút "Quên khoá trên máy này" nằm ở cuối thư viện.
