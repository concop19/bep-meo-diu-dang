# Hệ thống Thực khách, Lựa chọn Món ăn & Định giá (Customer & Order Selection System)

Thư mục tài liệu này định nghĩa **toàn bộ cơ chế lõi** về cách **Thực khách xuất hiện**, cách **khách chọn món dựa trên thực đơn người chơi đang sở hữu**, cơ chế **mở khóa Kỹ năng/Chứng chỉ Bệnh lý để đón Khách Bệnh Lý (trả giá cao hơn)**, và **công thức tính giá + thưởng**.

---

## Mục lục Tài liệu

1. **[01_CUSTOMER_TIERS.md](01_CUSTOMER_TIERS.md)** — Phân loại 3 tầng Thực khách (Thường $\rightarrow$ VIP Ẩm thực $\rightarrow$ Khách Bệnh Lý), ánh xạ trực tiếp **18 nhân vật Lottie** trong `D:\work_space\river\customer\`, điều kiện mở khóa & hệ số trả tiền.
2. **[02_ORDER_SELECTION_ENGINE.md](02_ORDER_SELECTION_ENGINE.md)** — Thuật toán Spawn khách (chống loãng pool), thuật toán chọn món từ `ownedRecipes` (đảm bảo 0% kẹt đơn), và quy tắc sinh yêu cầu Cắt (Gram) + Ướp (Vùng Xanh).
3. **[03_PRICING_AND_REWARDS.md](03_PRICING_AND_REWARDS.md)** — Công thức tính giá bán `Cá` & `Chuông`, bảng so sánh giá giữa Khách Thường / VIP / Khách Bệnh Lý (món đặc trị giá cao), cùng tương tác Buff & Đánh giá 3 tầng.
4. **[04_DATA_SCHEMAS.md](04_DATA_SCHEMAS.md)** — Cấu trúc TypeScript Interfaces, JSON mẫu (`customers.json`, `recipes.json`, `medical_skills.json`) và mã giả `generateCustomerOrder()` dùng ngay cho Sprint 0–1.
5. **[05_ARRIVAL_PACING_AND_REVIEWS.md](05_ARRIVAL_PACING_AND_REVIEWS.md)** — Bố cục **Sảnh Quán 2.5D**, hệ thống **mua tối đa 6 bàn & nâng cấp Bàn Vuông $\rightarrow$ Bàn Tròn (1 $\rightarrow$ 4 chỗ/bàn)**, nhịp khách tới theo chỗ trống/Ca, và hệ thống **Nhận xét *MèoReview***.
6. **[06_COOKING_SEASONING_FLOW.md](06_COOKING_SEASONING_FLOW.md)** — Bộ sơ đồ **Mermaid** chi tiết quy trình **Thớt Cắt SVG $\rightarrow$ Nồi Rắc/Rót Gia Vị (Hold/Tap) $\rightarrow$ Cứu món** ánh xạ trực tiếp từ **Vector 7 mùi vị (`0.0 – 1.0`)**.
7. **[07_ONBOARDING_FTUE.md](07_ONBOARDING_FTUE.md)** — Đặc tả **Onboarding 90 giây (Zero Login Wall)**, kịch bản 5 bước có Spotlight, lộ trình **mở khóa dần (Just-in-Time)** tránh ngợp người mới và phễu Analytics Marketing.

---

## Sơ đồ Tổng quan Luồng Chọn Khách & Chọn Món

```mermaid
flowchart TD
    A["Người chơi bấm MỞ CỬA Quán"] --> B["Kiểm tra ghế trống (Ghế Thường vs Ghế VIP cố định)"]
    B --> C{"Đang roll cho Ghế nào?"}
    C -->|Ghế Thường| D["Lọc Khách Thường đã mở khóa"]
    C -->|Ghế VIP cố định| E["Lọc VIP Ẩm thực + Khách Bệnh Lý ĐÃ MỞ KỸ NĂNG/CHỨNG CHỈ"]

    E --> F{"Có Bảng Lure hoặc VIP Pity?"}
    F -->|Có| G["Tăng trọng số nhóm VIP/Bệnh lý tương ứng"]
    F -->|Không| H["Roll theo trọng số VIP chuẩn"]

    D --> I["Chọn 1 Thực khách ngồi vào ghế"]
    G --> I
    H --> I

    I --> J{"Phân tầng Thực khách"}
    J -->|Khách Thường 1.0x| K["Chọn món từ ownedRecipes (1★–3★ phổ thông)"]
    J -->|VIP Ẩm thực 1.8x–2.5x| L["Ưu tiên món 3★–5★ & Món tủ trong ownedRecipes"]
    J -->|Khách Bệnh Lý 2.5x–3.5x| M["CHỈ chọn món có medicalTag khớp bệnh trong ownedRecipes"]

    K --> N["Sinh yêu cầu Cắt Gram + Vùng Xanh Ướp gia vị"]
    L --> N
    M --> N

    N --> O["Người chơi Cắt & Ướp → Chấm điểm 3 tầng"]
    O --> P["Tính tiền Cá = BasePrice × Hệ số Khách × Sao × Đánh giá × Buff"]
```

---

## 4 Nguyên tắc Thiết kế Bất Biến

1. **Khách chỉ gọi món trong Thực đơn bạn đang có (`ownedRecipes`):** Không bao giờ xuất hiện tình huống khách vào gọi món mà người chơi chưa mua công thức rồi bị phạt mất kiên nhẫn.
2. **Chưa mở Kỹ năng/Chứng chỉ Bệnh lý $\rightarrow$ Khách Bệnh Lý tuyệt đối KHÔNG vào quán:** Giữ cho người chơi mới có trải nghiệm nấu ăn thuần túy, chỉ khi tự nguyện học & mở khóa kỹ năng bệnh nào thì nhóm khách bệnh đó mới xuất hiện.
3. **Mở khóa Kỹ năng Bệnh lý = Mở khóa Nguồn Thu Cao Cấp:** Ngay khi nhận Chứng chỉ/Kỹ năng bệnh $X$, hệ thống tặng sẵn **1–2 công thức đặc trị**; khách bệnh $X$ vào quán **tự gọi thẳng món đặc trị đó** và trả giá **gấp `2.5x – 3.5x`** khách thường.
4. **Không loãng Pool Khách:** Luôn tách riêng **Ghế VIP/Đặc trị cố định** khỏi pool Khách Thường để càng mua nhiều khách thường thì tỷ lệ gặp khách VIP & Khách Bệnh Lý vẫn không bị giảm.
