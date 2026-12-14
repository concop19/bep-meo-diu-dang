# 06. Luồng Chế Biến 2 Bước (Thớt Cắt SVG → Nồi Rắc Gia Vị 7 Chiều)

Tài liệu trực quan hóa bằng **Mermaid** toàn bộ vòng đời chế biến 1 món ăn từ lúc nhận đơn tại Sảnh Quán 2.5D đến khi chấm điểm 3 tầng dựa trên **Vector 7 mùi vị thực tế** (`sweet, sour, salty, bitter, umami, spicy, astringent`).

---

## 1. Sơ Đồ Luồng Chế Biến (Cắt → Rắc/Rót Gia Vị → Cứu Món → Chấm Điểm)

```mermaid
flowchart TD
    A["Khách ngồi Sảnh Quán 2.5D gọi món R"] --> B{"Kiểm tra Tủ Lạnh (gram)"}
    B -->|Thiếu nguyên liệu| C["Bấm Đi Chợ → Mèo Qua Đường 3D → Chợ Mua Sỉ"]
    C --> D["Cộng gram vào Tủ Lạnh (<= Dung tích tủ)"]
    D --> E["Vào Bước 1: Màn hình Thớt Cắt (SVG clipPath)"]
    B -->|Đủ nguyên liệu| E

    E --> F["Kéo dao cắt 1–2 nguyên liệu chính (VD: 200g ± tolerance)"]
    F --> G["Trả phần dư về Tủ Lạnh + Tính vị nền 65% (gồm bitter & astringent)"]
    G --> H["Vào Bước 2: Màn hình Nồi Rắc Gia Vị"]

    H --> I["Hệ thống chọn Top 3–4 thanh vị hiển thị (scale 0.00–0.50 → 0–100%)"]
    I --> J{"Thao tác người chơi trên 5 Hũ Gia Vị"}

    J -->|Nhấn GIỮ Hold| K["Hũ nghiêng 125° đổ hạt liên tục + Âm thanh tăng cao độ"]
    J -->|Chạm NHANH Tap| L["Hũ lắc nhẹ rắc 1 nhúm tinh chỉnh (+0.02..+0.04)"]

    K --> M["Cập nhật Vector 7 vị thời gian thực (Nước mắm tăng kép umami + salty)"]
    L --> M

    M --> N{"Có vị nào vọt sang Vùng Đỏ?"}
    N -->|Có & Chưa dùng Gáo nước| O["Bấm Gáo Nước Lọc (1 lần/nồi): Nhân tất cả vị × 0.85"]
    O --> M
    N -->|Không / Đã hài lòng| P["Bấm Hoàn Tất & Bưng Ra Bàn"]

    P --> Q{"Chấm điểm 3 Tầng (evaluateSeasoning)"}
    Q -->|100% thanh trong Vùng Xanh| R["💖 HOÀN HẢO (1.5x Cá, 2x EXP, rơi Chuông VIP, 5★ MèoReview)"]
    Q -->|Lệch nhẹ 1 thanh Vùng Vàng| S["🟢 ĐẠT CHUẨN (1.0x Cá, 1x EXP, 3–4★ MèoReview)"]
    Q -->|Vọt Vùng Đỏ hoặc lệch >=2 thanh| T["🚨 CHƯA ĐẠT (0 Cá, -1 Tim Kiên Nhẫn, 1–2★ MèoReview)"]
```

---

## 2. Sơ Đồ Ánh Xạ Vector 7 Mùi Vị → Giao Diện Nồi Ướp

```mermaid
flowchart LR
    subgraph DATA["Data Gốc Món Ăn (7 chiều: 0.0 → 1.0)"]
        D1["bitter (Đắng)"]
        D2["astringent (Chát)"]
        D3["umami (Ngọt thịt)"]
        D4["salty (Mặn)"]
        D5["sweet (Ngọt)"]
        D6["sour (Chua)"]
        D7["spicy (Cay)"]
    end

    subgraph STEP1["Bước 1: Thớt Cắt Nguyên Liệu"]
        S1["Cắt đúng gram → Khóa 100% vị tự nhiên + 65% vị nền"]
    end

    subgraph STEP2["Bước 2: 5 Hũ Gia Vị (Hold / Tap) + Gáo Nước"]
        J1["🍾 Nước mắm (+umami & +salty)"]
        J2["🧂 Muối (+salty)"]
        J3["🍯 Đường (+sweet)"]
        J4["🍋 Chanh/Me (+sour)"]
        J5["🌶️ Ớt/Tiêu (+spicy)"]
        J6["💧 Gáo Nước Lọc (×0.85 cứu món)"]
    end

    D1 --> S1
    D2 --> S1
    D3 --> S1
    D4 --> S1
    D5 --> S1
    D6 --> S1
    D7 --> S1

    J1 --> D3
    J1 --> D4
    J2 --> D4
    J3 --> D5
    J4 --> D6
    J5 --> D7
```

---

## 3. Sequence Diagram: Chu Trình 1 Phiên Phục Vụ Tại Sảnh Quán 2.5D

```mermaid
sequenceDiagram
    actor Player as Người chơi
    participant Hall as Sảnh Quán 2.5D (6 Bàn)
    participant Engine as Order & Flavor Engine
    participant Kitchen as Thớt Cắt & Nồi Rắc
    participant Review as MèoReview & Save State

    Player->>Hall: Bấm "Mở Cửa Quán" (hoặc "Rung Chuông")
    Hall->>Engine: Kiểm tra ghế trống (2–24 chỗ) + MèoReview rating
    Engine-->>Hall: Spawn Khách (Thường / VIP / Bệnh lý đã có Chứng chỉ) + Món R
    Player->>Hall: Chạm Bong bóng gọi món trên bàn
    Hall->>Kitchen: Mở Thớt Cắt (Target grams)
    Player->>Kitchen: Kéo dao cắt SVG clipPath
    Kitchen->>Review: Trừ gram đã cắt, cất phần dư vào Tủ Lạnh
    Kitchen->>Kitchen: Chuyển Nồi Rắc (3–4 thanh vị, vị nền 65%)
    Player->>Kitchen: Hold/Tap 5 Hũ Gia Vị (+ Gáo nước nếu cần)
    Kitchen->>Engine: Chấm điểm 3 tầng trên Vector 7 vị
    Engine-->>Hall: Bưng món ra bàn → Rơi Cá / Chuông / EXP Mèo
    Player->>Hall: Chạm thu đồng Cá trên bàn & dọn ghế trống
    Hall->>Review: Đăng đánh giá 1★–5★ sau 15–30s / cuối Ca
```
