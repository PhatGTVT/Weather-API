# Weather-API

## Chạy local

1. Cài Node 24.
2. Chạy `npm install`.
3. Chạy docker compose up -d
4. Chạy `npm run dev`, rồi mở http://localhost:3000/health.

## Biến môi trường

Sao chép `.env.example` thành `.env` rồi điền giá trị. File `.env` không được commit.

| Biến                               | Bắt buộc | Mặc định                 | Ý nghĩa                                        |
| ---------------------------------- | -------- | ------------------------ | ---------------------------------------------- |
| `PORT`                             | Không    | `3000`                   | Cổng server lắng nghe                          |
| `VISUAL_CROSSING_API_KEY`          | Có       | không có                 | API key lấy ở visualcrossing.com. Thiếu        |
| thì server dừng ngay lúc khởi động |
| `VISUAL_CROSSING_TIMEOUT_MS`       | Không    | `5000`                   | Thời gian tối đa chờ Visual Crossing           |
| (mili giây). Quá hạn thì trả `504` |
| `REDIS_URL`                        | Không    | `redis://localhost:6379` | Địa chỉ Redis dùng làm cache                   |
| `CACHE_TTL_SECONDS`                | Không    | `1800`                   | Thời gian một kết quả sống trong cache (giây). |
| Hết hạn thì Redis tự xoá           |

## Theo dõi chặng

| Chặng | Ngày bắt đầu | Ngày qua | Số ngày thật | Số lần làm lại | Người chốt |
| ----- | ------------ | -------- | ------------ | -------------- | ---------- |
| 4     | 2026-12-22   |          |              |                |            |
