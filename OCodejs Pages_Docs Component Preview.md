# OCodejs Pages/Docs Component Preview

Sandbox React/Vite để xem component thật tại `src/components/PagesDocsBrandGuidelines.jsx`.

```bash
cd examples/pages-docs-preview
npm install
npm run dev
```

Preview này import trực tiếp component gốc từ project parent, truyền asset OCodejs thật qua prop `assets`, và compile Tailwind ở build-time để không cần request CDN render-blocking. Các ảnh preview được resize sang WebP, đặt tên content-hash trong `public/media/` và phục vụ qua route static `immutable` để hưởng CDN/browser cache; ảnh dưới màn hình đầu tiên dùng lazy loading. Website production vanilla tại root không bị thay đổi.

## Tương tác trong preview

- Dark mode là trạng thái mặc định; toàn bộ canvas dùng nền đen, chữ trắng và hairline border trắng. Nút `Light mode` chuyển sang paper surface sáng.
- Theme được lưu trong `localStorage` dưới key `ocodejs-preview-theme`.
- Thanh xanh trên cùng phản ánh vị trí scroll hiện tại.
- `Jump to rules` cuộn mượt tới phần Do/Don't.
- Search bar tìm section theo title/keyword; nhấn `/` để focus, `Escape` để xoá query, chọn kết quả để scroll tới section.
- Các tương tác copy mã màu và lệnh CLI tiếp tục được xử lý bên trong component gốc.

## GitHub Pages

Workflow [`deploy-pages-preview.yml`](../../.github/workflows/deploy-pages-preview.yml) tự động build và deploy Brand Guidelines lên GitHub Pages sau mỗi push vào `main`. Với repository hiện tại, URL public là:

```text
https://zskbot.github.io/ocodejs-brand-guidelines/
```

Workflow dùng `actions/configure-pages`, `actions/upload-pages-artifact` và `actions/deploy-pages`. Trong repository settings, GitHub Pages cần được đặt ở **Source: GitHub Actions**. Có thể chạy deploy thủ công bằng nút **Run workflow**.

Vite dùng `VITE_BASE_PATH=/${{ github.event.repository.name }}/` trong workflow để asset hoạt động đúng trên project site dạng `https://<user>.github.io/<repository>/`.

## Kiểm tra bundle trong Pull Request

Sau mỗi preview build, workflow sẽ chạy `npm run check:bundle-size` từ thư mục root. Kiểm tra này đo tổng JavaScript và CSS bundle ở dạng raw và gzip cho cả root website và preview; nếu vượt budget, Pull Request sẽ bị đánh fail để tránh tăng kích thước âm thầm. Có thể chạy thủ công:

```bash
cd ../..
npm run check:bundle-size
```

Nếu bundle vượt budget trong Pull Request, workflow sẽ gửi cảnh báo tùy chọn tới Slack (`SLACK_WEBHOOK_URL`) và/hoặc Telegram (`TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`) nếu các GitHub Actions Secrets này đã được cấu hình. Sau bước thông báo, workflow vẫn fail PR để regression không được merge.

Workflow dùng npm cache theo hai lockfile của project và cache riêng cho Lighthouse CLI `0.14.0`, vì vậy các lần build PR sau chỉ tải lại dependency khi lockfile hoặc phiên bản CLI thay đổi.

Trên Pull Request, workflow cũng build `origin/main` trong worktree tạm để so sánh median Performance score. Nếu PR giảm ít nhất 3 điểm, nhãn `performance-regression` được tự động gắn; khi score trở lại trong ngưỡng, nhãn được gỡ. Workflow không tự động rollback code.
