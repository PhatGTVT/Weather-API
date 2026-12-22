# Weather-API

API trung gian lấy thời tiết hiện tại của một thành phố từ Visual Crossing. Kết quả được
cache trong Redis, và có giới hạn số request theo IP.

## Chạy local

1. Cài Node 24 và Docker Desktop.
2. Chạy `npm install`.
3. Sao chép `.env.example` thành `.env` và điền `VISUAL_CROSSING_API_KEY`.
4. Chạy `docker compose up -d` để bật Redis.
5. Chạy `npm run dev`, rồi mở http://localhost:3000/health.

Các lệnh khác: `npm run lint`, `npm run typecheck`, `npm run build`.

## Biến môi trường

File `.env` không được commit.

| Biến                         | Bắt buộc | Mặc định                 | Ý nghĩa                                            |
| ---------------------------- | -------- | ------------------------ | -------------------------------------------------- |
| `PORT`                       | Không    | `3000`                   | Cổng server lắng nghe                              |
| `VISUAL_CROSSING_API_KEY`    | Có       | không có                 | API key lấy ở visualcrossing.com. Thiếu            |
|                              |          |                          | thì server dừng ngay lúc khởi động                 |
| `VISUAL_CROSSING_TIMEOUT_MS` | Không    | `5000`                   | Thời gian tối đa chờ Visual Crossing               |
|                              |          |                          | (mili giây). Quá hạn thì trả `504`                 |
| `REDIS_URL`                  | Không    | `redis://localhost:6379` | Địa chỉ Redis dùng làm cache                       |
| `CACHE_TTL_SECONDS`          | Không    | `1800`                   | Thời gian một kết quả sống trong cache (giây).     |
|                              |          |                          | Hết hạn thì Redis tự xoá                           |
| `RATE_LIMIT_MAX`             | Không    | `30`                     | Số request tối đa của mỗi IP trong một khoảng thời |
|                              |          |                          | gian. Vượt thì trả `429`                           |
| `RATE_LIMIT_WINDOW_SECONDS`  | Không    | `60`                     | Độ dài khoảng thời gian tính giới hạn (giây)       |

## API

### `GET /weather/:city`

Ví dụ: `GET /weather/hanoi`

```json
{
  "city": "Hanoi, Vietnam",
  "temperatureC": 31.2,
  "humidity": 64,
  "description": "Clear"
}
```

Header trả về:

- `X-Cache`: `HIT` nếu lấy từ cache, `MISS` nếu vừa gọi Visual Crossing.
- `RateLimit`: số lượt còn lại trong khoảng thời gian hiện tại.

### Mã lỗi

Mọi lỗi đều có dạng `{ "error": { "code": "...", "message": "..." } }`.

| Mã  | `code`             | Khi nào                                                   |
| --- | ------------------ | --------------------------------------------------------- |
| 400 | `INVALID_CITY`     | Tên thành phố rỗng hoặc dài quá 100 ký tự                 |
| 404 | `CITY_NOT_FOUND`   | Visual Crossing không tìm thấy thành phố                  |
| 404 | `NOT_FOUND`        | Đường dẫn không tồn tại                                   |
| 429 | `RATE_LIMITED`     | Một IP gọi vượt giới hạn                                  |
| 502 | `UPSTREAM_ERROR`   | Visual Crossing lỗi, sai key, hoặc trả dữ liệu sai dạng   |
| 504 | `UPSTREAM_TIMEOUT` | Visual Crossing phản hồi quá `VISUAL_CROSSING_TIMEOUT_MS` |
| 500 | `INTERNAL_ERROR`   | Lỗi không lường trước                                     |

### `GET /health`

Trả `{ "status": "ok" }`. Không bị giới hạn request.

## Vì sao cache và dữ liệu được phép cũ bao lâu

**Vì sao cache.** Mỗi lần gọi Visual Crossing tốn một phần hạn mức của gói free và mất
thời gian chờ mạng. Nhiều người hỏi cùng một thành phố trong thời gian ngắn thì chỉ cần
gọi nhà cung cấp một lần. Lần sau lấy từ Redis, nhanh hơn rõ rệt.

**Dữ liệu được phép cũ tối đa 30 phút** (`CACHE_TTL_SECONDS=1800`). API trả thời tiết
_hiện tại_, mà nhiệt độ và độ ẩm của một thành phố thay đổi chậm trong 30 phút, nên sai
lệch này chấp nhận được. Con số 12 giờ mà đề bài gợi ý quá dài cho thời tiết hiện tại,
vì cuối ngày có thể lệch nhiều. Nếu sau này thêm dự báo nhiều ngày thì dữ liệu đó có thể
dùng TTL dài hơn.

**Cách cache hoạt động:**

- Key có dạng `weather:<tên thành phố viết thường>`, ví dụ `weather:hanoi`.
- Chỉ cache kết quả thành công. Lỗi `404`, `502`, `504` không được lưu, nên lỗi tạm thời
  không bị giữ lại.
- Redis hỏng thì API vẫn gọi Visual Crossing trực tiếp (chỉ chậm hơn), vì cache chỉ để
  tăng tốc, không phải nguồn dữ liệu.
- Kiểm tra TTL: `redis-cli TTL weather:hanoi` phải ra một số dương không quá 1800.

## Theo dõi chặng

| Chặng | Ngày bắt đầu | Ngày qua   | Số ngày thật | Số lần làm lại | Người chốt |
| ----- | ------------ | ---------- | ------------ | -------------- | ---------- |
| 4     | 2026-12-22   | 2026-12-22 | 1            |                |            |
