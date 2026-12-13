# Giftlove — Personalized Digital Gift Experience Builder

Bản sản phẩm thử nghiệm tiếng Việt cho nền tảng quà tặng kỹ thuật số cá nhân hóa, bao gồm bốn nhóm: Cầu hôn & Tỏ tình, Thư tình & Lời yêu thương, Quà tặng gia đình và Quà Giáng sinh.

> Giftlove là tên sản phẩm đã được chọn cho bản demo.

## Phạm vi đã triển khai trong v0.2.0

- Trang giới thiệu sản phẩm và bốn bộ sưu tập.
- Quy trình tạo quà 7 bước: dịp/người nhận → phong cách → câu chuyện → media → thứ tự trải nghiệm → xem trước → xuất quà.
- Bộ câu hỏi cá nhân hóa khác nhau theo từng nhóm sản phẩm.
- Template “Mở khi…” cho thư tình, “Cây thông lời chúc” và “24 ngày điều lành” cho Noel.
- Các block mở lời nhắn, bật/tắt và sắp xếp trình tự trải nghiệm.
- Chọn template và phong cách cảm xúc.
- Thêm ảnh, âm thanh và video; ảnh được giảm kích thước phía trình duyệt trước khi lưu.
- Luồng Instagram Import demo: nhập URL profile hoặc bài viết, lọc Posts/Albums/Reels, mở album và chọn ảnh riêng lẻ.
- Dữ liệu Instagram hiện là bộ ảnh minh họa cục bộ; demo không đăng nhập, không gọi Instagram và không tải nội dung thật.
- Bật/tắt và sắp xếp các block nội dung.
- Xem trước trải nghiệm người nhận.
- Lưu, mở, xóa và nhập bản nháp bằng IndexedDB trên thiết bị.
- Xuất một trang quà HTML độc lập có thể mở bằng trình duyệt; media được nhúng vào tệp.
- Trang quà có trải nghiệm mở lần lượt từng phần, thiệp “mở khi…”, cây thông mở lời chúc, lịch lời nhắn 24 ngày và tải lời hồi đáp.
- Dùng bảng chia sẻ của thiết bị khi hỗ trợ Web Share API cho tệp; nếu không, tải tệp để gửi thủ công.
- Xuất/nhập dữ liệu JSON.
- PWA shell và cache tĩnh để hỗ trợ mở lại ứng dụng khi offline sau lần truy cập đầu tiên.
- Responsive cho desktop và mobile.

## Những phần chưa được triển khai

Đây là bản frontend MVP có thể chạy độc lập, **chưa phải dịch vụ xuất bản quà trực tuyến production**.

- Link quà riêng truy cập được trên thiết bị khác và QR thực.
- Instagram Profile Scanner / Post Extractor thật, OAuth/adapter dịch vụ, kiểm tra quyền truy cập và quyền sử dụng media.
- Tài khoản, xác thực và trang quản lý cloud.
- Cloudflare Workers API, D1 và R2.
- Link chỉnh sửa riêng, mật khẩu và quyền truy cập theo nhóm.
- QR code trỏ đến quà đã xuất bản.
- Gửi qua email, WhatsApp/Messenger API và lịch gửi theo múi giờ.
- Đồng biên tập, cây thông nhiều người cùng gửi lời chúc, lịch Advent có khóa thời gian.
- AI hỗ trợ viết nội dung; hiện chưa gọi AI và không tự tạo kỷ niệm.
- Thanh toán, gói tính năng, analytics và inbox lời hồi đáp online.

Trong phiên bản này, người dùng có thể tải tệp HTML và gửi nó như một tệp đính kèm. Bản nháp chỉ nằm trong trình duyệt/thiết bị tạo quà. Không dùng nội dung thật nhạy cảm để thử nghiệm trên thiết bị công cộng.

## Chạy trên Windows CMD

Yêu cầu Node.js 20 trở lên. Dự án hiện không có dependency runtime bên ngoài.

```cmd
cd path\to\giftlove
npm run dev
```

Mở `http://localhost:4173`. Để thử Instagram Import, tạo một món quà, đi tới bước **Ảnh & âm thanh**, dán một URL Instagram công khai bất kỳ theo dạng profile hoặc permalink, rồi chọn **Xem thư viện**. Demo hiển thị bộ dữ liệu ảnh minh họa được đóng gói cùng source; không gọi Instagram thật.

Tạo bản build tĩnh:

```cmd
npm run build
```

Thư mục phát hành được tạo ở `dist\`. Có thể host thư mục này trên Pages hoặc static hosting tương thích. Để kiểm tra build cục bộ:

```cmd
cd dist
node ..\scripts\dev.mjs
```

## Cấu trúc thư mục

```text
giftlove/
├── index.html                 # Vietnamese-first landing page + builder shell
├── styles.css                 # Responsive design system and application styles
├── service-worker.js          # Static PWA cache
├── package.json               # Dependency-free Node scripts
├── src/
│   ├── data.js                # Product categories, prompts, templates and blocks
│   ├── instagram.js           # Safe Instagram URL parsing
│   ├── instagram-demo.js      # Local illustrative profile/media catalogue
│   ├── main.js                # Builder workflow and UI interactions
│   ├── storage.js             # IndexedDB draft persistence
│   └── export.js              # Standalone recipient gift-page exporter
├── public/
│   ├── demo-media/            # Local demo-only image assets
│   ├── icon.svg
│   └── manifest.webmanifest
├── scripts/
│   ├── dev.mjs                # Local static development server
│   └── build.mjs              # Static production build
├── tests/
│   ├── catalog.test.mjs
│   └── export.test.mjs
├── THIRD_PARTY_NOTICES.md
└── LICENSE
```

## Thiết kế sản phẩm và nguyên tắc nội dung

1. Không bắt đầu bằng một trang trống. Builder hỏi theo ngữ cảnh và dịp tặng.
2. Người dùng là nguồn sự thật cho câu chuyện. Hệ thống không được bịa lần gặp đầu, ký ức, lời hứa hoặc chi tiết cá nhân.
3. Có thể bỏ qua câu hỏi không phù hợp; chỉ yêu cầu tên người nhận và lời nhắn kết thúc tối thiểu.
4. Tách nội dung, media và trình tự block khỏi template để một engine có thể phục vụ nhiều dịp.
5. Link người nhận và quyền chỉnh sửa phải là hai quyền riêng biệt khi triển khai backend.
6. Backend production nên dùng API server-side, D1 lưu metadata và trạng thái, R2 lưu media; không lưu media lớn trong D1 hoặc localStorage.
7. Chỉ xác nhận thanh toán từ webhook server-side đã kiểm tra chữ ký và có idempotency.

## Định hướng triển khai tiếp theo

### Phase 2 — Cloud publish

- Cloudflare Worker API + D1 migrations + R2 media.
- Tạo gift ID không tuần tự, share token entropy cao; chỉ lưu hash token.
- Tách recipient token và editor token.
- Upload presigned hoặc upload qua Worker có giới hạn dung lượng, xác thực MIME và kiểm soát quyền.
- Gift page route đọc dữ liệu đã xuất bản, hỗ trợ revoke/expire.

### Phase 3 — Delivery & collaboration

- QR generator cho gift URL thật.
- Email delivery queue, schedule và timezone-aware delivery.
- Contributor invitation, moderation và chống spam.
- Reply inbox và event analytics có giới hạn dữ liệu.

### Phase 4 — Product expansion

- Proposal response flow.
- Open-when letters và time-locked gifts.
- Family co-creation và Christmas tree wishes.
- Advent calendar, 3D scenes, realtime rooms.
- AI writing assistant chỉ dựa trên dữ kiện user nhập, có nút xem/sửa và không tự phát hành.

## Kiểm tra

```cmd
npm test
npm run build
```

Các test hiện tại kiểm tra bộ catalog có đủ bốn nhóm và HTML exporter escape nội dung do người dùng nhập. Chúng chưa thay thế kiểm thử trình duyệt, accessibility, bảo mật upload hay kiểm thử backend.

## License

Mã nguồn mới của Giftlove được phát hành theo MIT License. Xem `LICENSE` và `THIRD_PARTY_NOTICES.md`.
