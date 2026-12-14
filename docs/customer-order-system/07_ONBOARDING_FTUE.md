# 07. Thiết Kế Onboarding Chuẩn (FTUE — Trải Nghiệm 90 Giây Đầu Tiên)

> **Mục tiêu cốt lõi:** Người chơi bấm vào link Web từ quảng cáo / mạng xã hội phải **chơi được ngay trong 5 giây**, hiểu trọn vẹn vòng lặp **Mở quán $\rightarrow$ Cắt $\rightarrow$ Rắc $\rightarrow$ Thu Cá $\rightarrow$ Quay Gacha** trong **90 giây đầu**, **không bị ngợp chữ**, và **không gặp bất kỳ rào cản đăng nhập nào** trước khi thích game.

---

## 1. 4 Nguyên Tắc Vàng Khi Thiết Kế Onboarding Cho Web Game

1. **Zero Login Wall (Chơi ngay không cần đăng nhập):** Lưu tạm toàn bộ tiến trình vào `localStorage` ở chế độ Khách (Guest). Chỉ gợi ý đăng nhập Google/Email (tặng thưởng `+5 Chuông`) sau khi người chơi đã qua Ca 2 hoặc muốn nạp gói ưu đãi.
2. **Learn by Doing (Vừa chạm vừa hiểu — Không hiện bảng chữ dài):** Mỗi bước chỉ có **1 câu thoại ngắn (≤ 12 chữ)** của Mèo Đầu Bếp + **vòng sáng Spotlight** chỉ đúng 1 nút cần bấm.
3. **Guaranteed "Aha! Moment" (Chắc chắn thắng đẹp đơn đầu tiên):** Đơn hàng đầu tiên được tinh chỉnh dung sai rộng và kịch bản có sẵn Gáo Nước cứu món (nếu lỡ tay) để 100% người mới cảm nhận niềm vui **💖 Hoàn Hảo + Tiếng Ting + MèoReview 5★**.
4. **Progressive Disclosure (Mở khóa tính năng theo đúng lúc cần — Just-in-Time):** Không đổ cả 14 màn hình ra cùng lúc; giấu gọn các nút phụ ở Ca 1 và chỉ mở ra từng lớp khi người chơi đụng tới.

---

## 2. Sơ Đồ Luồng Onboarding 90 Giây & Mở Khóa Dần (Mermaid)

```mermaid
flowchart TD
    S0["Mở Link Web (0s) — Vào thẳng Gian Bếp (Không bắt Login)"] --> S1["Bước 1 (0–10s): Mèo chào & Đặt tên Quán (hoặc chọn nhanh) → Tặng vốn đầu"]
    S1 --> S2["Bước 2 (10–25s): Spotlight nút MỞ CỬA QUÁN → Vào Sảnh Quán 2.5D"]
    S2 --> S3["Mèo Con Yếm Xanh bước vào Bàn 1 gọi 'Canh Rau Củ Thanh Mát'"]
    S3 --> S4["Bước 3A (25–40s): Thớt Cắt — Kéo dao theo vạch sáng cắt 150g → Dư về Tủ lạnh"]
    S4 --> S5["Bước 3B (40–55s): Nồi Rắc — Chỉ sáng 2 hũ (Nước mắm & Đường), Hold/Tap vào Vùng Xanh"]
    S5 --> S6{"Lỡ rắc vọt sang Vùng Đỏ?"}
    S6 -->|Có| S6B["Hướng dẫn bấm Gáo Nước Lọc cứu món ngay → Quay lại Vùng Xanh"]
    S6B --> S7["Bước 4 (55–75s): Bưng ra bàn → Chạm thu đồng Cá + Đọc MèoReview 5★ đầu tiên"]
    S6 -->|Không| S7
    S7 --> S8["Bước 5 (75–90s): Tặng 1 Vé Bí Kíp → Quay Gacha miễn phí (100% trúng món 4★)"]
    S8 --> FREE["KẾT THÚC ONBOARDING CỐT LÕI → Thả tự do chơi nốt Ca 1"]

    FREE --> JIT1["Just-in-Time #1 (Khi cạn đồ Tủ lạnh): Mở Đi Chợ Qua Đường 3D + Chợ Mua Sỉ"]
    JIT1 --> JIT2["Just-in-Time #2 (Khi đủ 400 Cá): Gợi ý Cửa Hàng Bếp (Mở Bàn 3 / Nâng Tủ Lạnh)"]
    JIT2 --> JIT3["Just-in-Time #3 (Sau Ca 2): Mở Bản Tin Hàng Ngày + Voucher Giờ Vàng + Tab Bác Sĩ Mèo"]
    JIT3 --> JIT4["Just-in-Time #4 (Sau Ca 3 / Trước khi nạp): Gợi ý Liên kết Tài khoản (+5 Chuông Cloud Save)"]
```

---

## 3. Kịch Bản Chi Tiết 5 Bước Trong 90 Giây Đầu Tiên

### Trạng thái Khởi tạo (`onboardingStep = 0`)
* **Tài sản cấp sẵn:** `300 Cá`, `5 Chuông`, `1 Vé Bí Kíp`, Tủ lạnh Cấp 1 (`3,000g`) chứa sẵn **`500g Cà rốt` + `500g Cá` + `500g Bông cải`**, 3 công thức mở sẵn (*Canh Rau Củ*, *Cá Hấp Gừng*, *Thịt Kho*), 2 bàn mở sẵn (Bàn 1 Thường + Bàn 2 VIP).
* **UI rút gọn ở Ca 1:** Tạm ẩn badge *Bác Sĩ Mèo*, *Bản tin ngày*, *Voucher Giờ Vàng*, *Cửa hàng nạp tiền* để màn hình cực thoáng, chỉ để sáng đúng các nút của vòng lặp chính.

| Bước | Thời gian | Màn hình | Lời thoại Mèo Đầu Bếp (Ngắn gọn) | Thao tác bắt buộc & Phản hồi (Juice) |
| :-: | :-: | :--- | :--- | :--- |
| **1** | `0–10s` | **Gian Bếp (`Home`)** | *"Meow! Chào bếp trưởng mới! Đặt tên cho quán nhé?"* | Hiện 3 tên gợi ý bấm 1 chạm (*Bếp Mèo Mướp*, *Quán Cơm Nhà*, *Tiệm Mèo Béo*) hoặc tự gõ $\rightarrow$ bấm **`Bắt đầu ngay!`**. |
| **2** | `10–25s` | **Sảnh Quán 2.5D** | *"Bấm **Mở Cửa** để đón vị khách đầu tiên nào!"* | Spotlight nút **`Mở Cửa`**. Ngay khi bấm, **Mèo Con Yếm Xanh** đi từ cửa lên Bàn 1 $\rightarrow$ bật bong bóng tô *Canh Rau Củ*. Spotlight chạm vào bong bóng. |
| **3A** | `25–40s` | **Thớt Cắt SVG** | *"Kéo dao theo vạch sáng để cắt **150g** cà rốt nha!"* | Vạch cắt mục tiêu (`150g`) phát sáng kèm bàn tay mô phỏng kéo mẫu. Cắt xong hiện animation **`350g` phần dư bay tọt về Tủ lạnh** $\rightarrow$ tự chuyển sang Nồi. |
| **3B** | `40–55s` | **Nồi Rắc Gia Vị** | *"**Nhấn giữ** hũ gia vị để rót, **thả tay** ở Vùng Xanh!"* | Chỉ mở sáng 2 hũ cần thiết (**Nước mắm** & **Đường**). Khi thả đúng Vùng Xanh vang tiếng **`Ting!`** + pop **`Chuẩn vị! ✨`** $\rightarrow$ bấm **`Bưng ra bàn!`**. |
| **4** | `55–75s` | **Sảnh Quán 2.5D** | *"Tuyệt vời! Chạm vào đồng **Cá** trên bàn để thu tiền nhé!"* | Mèo Con ăn ngon lành $\rightarrow$ thả đồng `Cá` lấp lánh (`+53 Cá`) + nổi thẻ **MèoReview `★★★★★`** đầu tiên (*"Canh thanh mát quá, 10 điểm!"*). |
| **5** | `75–90s` | **Máy Quay Bí Kíp** | *"Tặng bạn **1 Vé Bí Kíp**! Quay thử món Đặc sản nhé!"* | Bấm quay $\rightarrow$ hiệu ứng mở hộp rực rỡ, **100% trúng 1 món `4★` đẹp mắt** (VD: *Cá Hồi Sốt Cam*) $\rightarrow$ Kết thúc hướng dẫn bắt buộc, trả toàn quyền điều khiển! |

---

## 4. Lộ Trình Mở Khóa Tính Năng Dần (Just-in-Time Progressive Disclosure)

Để người mới không bị choáng bởi 14 màn hình, các tính năng mở rộng sẽ **tự mở khóa & hiện 1 câu hướng dẫn ngắn đúng thời điểm xảy ra sự kiện**:

| Mốc kích hoạt (Trigger) | Tính năng được mở khóa | Câu dẫn Just-in-Time (1 dòng) | Phần thưởng làm quen |
| :--- | :--- | :--- | :--- |
| **Trong Ca 1 (Khách số 2)** | **Nút `🔔 Rung Chuông Mời Khách`** | *"Chỗ còn trống nhiều, bấm **Rung chuông** để gọi khách vào nhanh hơn nhé!"* | Khách vào ngay lập tức |
| **Khi nguyên liệu trong Tủ lạnh < `200g`** | **Đi Chợ Qua Đường 3D (`Mèo Qua Đường`) + Chợ Mua Sỉ** | *"Tủ lạnh sắp hết đồ rồi! Cùng Mèo **qua đường đi chợ mua sỉ** nào!"* | Tặng mã **`-20%`** cho lần đi chợ đầu tiên |
| **Hết Ca 1 (Tổng kết Ca)** | **Tab `Lịch Sử` (Nhật ký Quầy & MèoReview)** | *"Ca 1 thành công rực rỡ! Xem khách chấm sao cho quán nhé!"* | Thưởng hoàn thành Ca 1 (`+50 Cá`) |
| **Khi ví đạt ≥ `400 Cá`** | **Cửa Hàng Bếp (Mở Bàn 3 / Nâng Cấp Tủ Lạnh)** & **Sổ Thực Khách** | *"Bạn đủ tiền rồi! Mở thêm **Bàn 3** hoặc nâng **Tủ Lạnh 6kg** để đón đông khách hơn!"* | Hướng dẫn chạm Bàn 3 khóa |
| **Bắt đầu Ca 2** | **Hồ sơ Đầu Bếp Mèo (Tiến hóa & Kỹ năng)** + **Bản Tin Hàng Ngày & Voucher Giờ Vàng** | *"Đọc **Bản tin hôm nay** nhận ngay `+40 Cá` và săn Voucher Khung Giờ Vàng!"* | Mở khóa Chuỗi 7 Ngày |
| **Bắt đầu Ca 3** | **Tab Bác Sĩ Mèo (Chứng chỉ 30 câu $\rightarrow$ VIP Bệnh lý)** | *"Muốn kiếm gấp **3.5 lần Cá**? Thi lấy Chứng chỉ Bác Sĩ để đón Khách Đặc Trị nhé!"* | Tặng `+20 Cá` khi mở Tab lần đầu |
| **Sau Ca 3 (hoặc khi bấm Nạp tiền)** | **Đăng nhập Google/Email (Cloud Save) & Cửa Hàng Nạp `Chuông`** | *"Liên kết tài khoản để **không bao giờ mất quán** trên mọi thiết bị!"* | Tặng **`+5 Chuông`** ngay khi liên kết |

---

## 5. Xử Lý Ngoại Lệ (Edge Cases) & Chỉ Số Đo Lường Marketing

### A. Failsafes Chống Gãy Trải Nghiệm Người Mới
1. **Lưu tiến độ từng bước (`onboardingStep: 0..6`):** Nếu người chơi tải lại trang ở Bước 3B, game tự phục hồi đúng Bước 3B chứ không bắt đặt tên quán lại từ đầu.
2. **Nút `Bỏ qua hướng dẫn` (Skip):** Đặt kín đáo ở góc trên phải từ Bước 2 trở đi (dành cho người chơi cũ hoặc dev test) — bấm Skip vẫn cấp đủ `300 Cá` + món `4★` khởi đầu.
3. **Chống thua ở Món đầu tiên:** Trong Bước 3B, nếu người chơi lỡ tay nhấn giữ quá lâu làm thanh vị nhảy sang Vùng Đỏ $\rightarrow$ hệ thống dừng nhẹ và hiện mũi tên chỉ vào **Gáo Nước Lọc (`× 0.85`)** để họ tự cứu món thành công thay vì bị báo `🚨 Chưa Đạt`.
4. **Chống nản ở lần Đi Chợ 3D đầu tiên:** Trong lần đầu chơi `Mèo đầu bếp qua đường.html`, nếu lỡ va xe ở hàng 5, cho phép **Chơi lại ngay không tốn phí** hoặc **Đi thẳng tới Chợ** vẫn giữ mã `-10%`.

### B. Schema Lưu Trạng Thái Onboarding (`src/types/game.ts`)
```ts
export interface OnboardingState {
  completedCore: boolean;          // true sau khi hoàn thành Bước 5 (90 giây)
  currentStep: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  seenJitTips: {
    bellPromote: boolean;
    marketCrossyRoad: boolean;
    shopExpandTable: boolean;
    dailyNewsVoucher: boolean;
    doctorCatCert: boolean;
    cloudSavePrompt: boolean;
  };
}
```

### C. Phễu Đo Lường Marketing (Analytics Funnel Events)
Khi chạy quảng cáo kéo người dùng vào Web App, bắt buộc log 6 sự kiện nhẹ này để biết người chơi bị rơi ở bước nào:
1. `ob_01_landed` (Mở web thành công)
2. `ob_02_opened_shop` (Bấm Mở Cửa đón khách đầu)
3. `ob_03_sliced_first` (Cắt xong nguyên liệu đầu tiên)
4. `ob_04_seasoned_first` (Rắc gia vị & phục vụ xong món đầu)
5. `ob_05_gacha_pulled` (Quay xong Vé Bí Kíp miễn phí — **Hoàn tất Onboarding 90s**)
6. `ob_06_shift1_completed` (Hoàn tất Ca 1 — sẵn sàng đo Day-1 / Day-7 Retention)
