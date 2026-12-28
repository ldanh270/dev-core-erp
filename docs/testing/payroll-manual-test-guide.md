# Hướng dẫn Test Thủ công (QA Guide) — Luồng Payroll Mới

Tài liệu này giúp bạn tự test đầy đủ toàn bộ 6 module Payroll vừa hoàn thiện trên `http://localhost:5173/`, chỉ rõ **kịch bản nào test bằng 1 tài khoản** và **kịch bản nào cần mở song song nhiều tài khoản (Employee / HR / GM / Part-time)**.

---

## 0. Tài khoản Seed & Cách chuẩn bị môi trường

> [!TIP]
> **Mẹo test nhiều tài khoản cùng lúc:** Mở **1 cửa sổ Chrome thường** cho `hr_manager` (hoặc `admin`), **1 cửa sổ Ẩn danh (Incognito)** cho `employee` / `part_time`, và **1 profile khác** (hoặc đổi login) cho `general_manager` để test phân tách quyền Tạo ↔ Duyệt mà không phải đăng xuất liên tục.

### Danh sách tài khoản có sẵn sau khi seed

*(Mật khẩu lấy từ biến `SEED_PASSWORD` trong file `.env` của bạn.)*

| Username | Vai trò (Role) | Quyền Payroll chính | Dùng để test gì? |
| :--- | :--- | :--- | :--- |
| **`admin`** | Admin | Toàn quyền (`create`, `update`, `delete`, `approve`, config) | Test nhanh 1 người từ đầu đến cuối (tạo → sửa → duyệt → thanh toán) |
| **`hr_manager`** | HR Manager | `read`, `create`, `update`, `delete`, `config` *(KHÔNG có `approve`)* | Tạo thành phần/mẫu lương, tạo bảng lương, sửa công thức, gửi duyệt, tạo thưởng/phạt, tạo đợt tạm ứng |
| **`general_manager`** | General Manager | `read`, **`approve`** *(KHÔNG có `create`/`update`)* | Phê duyệt / Từ chối / Xác nhận đã thanh toán (`PAID`) bảng lương; Duyệt / Từ chối / Giải ngân / Tất toán tạm ứng |
| **`employee`** | Nhân viên Full-time | Chỉ xem dữ liệu cá nhân | Gửi/hủy đơn xin tạm ứng cá nhân, xem `Phiếu lương của tôi` (công ngày, thu nhập, khấu trừ, tạm ứng cấn trừ) |
| **`part_time`** | Nhân viên Part-time | Chỉ xem dữ liệu cá nhân (`workScheduleType = PART_TIME`) | Test bảng lương hỗn hợp (union cột FT + PT có ô `—`), mẫu `Standard Part-Time`, tab `Dự án (PT)` |

### Dữ liệu sẵn có trong DB sau khi seed
- **44 `SalaryComponent` thống nhất:** 19 `SYSTEM` + 12 `CONSTANT` + 13 `FORMULA` (đã bỏ hoàn toàn `SalaryVariable`).
- **2 `PayslipTemplate` mặc định:** `Standard Full-Time` và `Standard Part-Time`.
- **1 bảng lương đã seed sẵn:** Kỳ **Tháng 10/2026** (`APPROVED`, 12 NV) — rất tiện để test ngay **chặn kỳ đã khóa (`409`)**, **chống trùng NV cùng kỳ**, và **chuyển `APPROVED → PAID`**.
- **Chấm công demo:** Đã có dữ liệu chấm công tới hết **Tháng 11/2026** — dùng kỳ **Tháng 11/2026** và **Tháng 12/2026** để test tạo mới bảng lương `DRAFT`!

---

## 1. Test Formula Engine (HyperFormula) & Unified `SalaryComponent`

- **Tài khoản cần dùng:** `admin` hoặc `hr_manager` *(1 acc)*
- **Đường dẫn:** `/payroll/salary-components`

### Kịch bản 1.1 — Kiểm tra cấu trúc hợp nhất (bỏ `SalaryVariable`)
1. Mở menu **Bảng lương** ở sidebar → xác nhận **không còn mục Biến lương (`Salary Variables`)**, thay vào đó có: `Quản lý bảng lương`, `Phát sinh thưởng/phạt (Apply)`, `Tạm ứng lương (Advance)`, `Thành phần lương`, `Mẫu phiếu lương`, `Cấu hình lương NV`, `Chu kỳ lương`, `Phiếu lương của tôi`.
2. Trên `/payroll/salary-components`, bấm lần lượt 4 tab: `Tất cả (44)` · `Công thức Excel (13)` · `Hằng số (12)` · `Mặc định hệ thống (19)`.
3. Kiểm tra các dòng `Mặc định hệ thống (SYSTEM)` (vd `baseSalary`, `actualWorkingDays`, `totalTaxableIncome`) → **không cho sửa công thức, không cho xóa**.

### Kịch bản 1.2 — `ExcelFormulaInput` Autocomplete & Live Preview
1. Bấm **Thêm thành phần lương**, chọn Nguồn = `Công thức Excel (FORMULA)`, Loại = `Thu nhập (ADDITION)`, bật `Chịu thuế TNCN`.
2. Đặt Mã = `diligenceBonus`, Tên = `Thưởng chuyên cần`.
3. Trong ô Công thức, gõ thử `IF(act` → xác nhận popup gợi ý mở ngay tại con trỏ gồm cả **hàm Excel (`IF`, `IFS`)** và **thành phần (`actualWorkingDays`)**. Dùng phím `↑/↓` + `Enter` để chèn.
4. Nhập công thức đầy đủ *(không cần dấu `=` ở đầu)*:
   ```excel
   IF(actualWorkingDays >= standardWorkingDays, 500000, 0)
   ```
   - **Kỳ vọng:** Sau ~400ms hiện badge xanh **Kết quả thử (NV mẫu): `500.000 ₫`** + danh sách phụ thuộc `actualWorkingDays`, `standardWorkingDays`.
5. **Test chặn tham chiếu vòng (`#CYCLE!`):**
   - Lưu thành phần `diligenceBonus` ở trên, sau đó thử tạo thành phần thứ 2 gọi `diligenceBonus`, rồi quay lại sửa `diligenceBonus` gọi ngược lại thành phần thứ 2 (hoặc tự gọi chính nó: `diligenceBonus + 100000`).
   - **Kỳ vọng:** Hiện lỗi rõ ràng dạng vòng lặp (`#CYCLE!`) và **không cho lưu**.
6. **Test chặn xóa khi đang bị tham chiếu:**
   - Thử bấm Xóa một `CONSTANT` đang được dùng (vd `standardWorkingDays` hoặc `mealAllowanceDefault`).
   - **Kỳ vọng:** Backend trả lỗi `409 Conflict` nêu rõ các thành phần đang phụ thuộc vào nó.

### Kịch bản 1.3 — `LeavePolicySettings` dùng chung HyperFormula
- Vào `/attendance/leave-policy` → kiểm tra ô công thức thâm niên dùng `ExcelFormulaInput` (gợi ý hàm Excel như `INT`, `FLOOR`, `IF` + biến phép năm), thử nhập `INT(seniorityYears / 5)` và lưu thành công.

---

## 2. Test `PayslipTemplate` & Pre-fill khi Thêm NV / Tạo Hợp đồng

- **Tài khoản cần dùng:** `admin` hoặc `hr_manager` *(1 acc)*

### Kịch bản 2.1 — Cấu hình Mẫu phiếu lương (`/payroll/payslip-templates`)
1. Mở chỉnh sửa `Standard Full-Time` → kiểm tra các cấu hình mới:
   - `Mặc định cho lịch làm việc` (`FULL_TIME` / `PART_TIME`), `Mặc định cho loại nhân viên`, công tắc `Mẫu mặc định chung`.
   - Nút **`Đưa lên` / `Đưa xuống`** (`sortOrder`) để sắp xếp thứ tự cột sẽ hiện trên bảng lương Excel.
   - Ô công thức ghi đè (`overrideFormula`) cho từng thành phần trong mẫu sử dụng `ExcelFormulaInput`.

### Kịch bản 2.2 — Tự động Pre-fill khi Thêm Nhân viên mới (`/employees/create`)
1. Vào `/employees/create`, chuyển sang tab **Công việc**.
2. Đổi **Lịch làm việc** từ `Full-time` → `Part-time` → **Kỳ vọng:** Ô `Mẫu phiếu lương ban đầu` tự đổi từ `Standard Full-Time` sang `Standard Part-Time`.
3. Đổi lại về `Full-time`, nhập `Lương cơ bản ban đầu` (vd `15000000`) và hoàn tất tạo nhân viên.
4. Vào `/payroll/employee-salary` tìm nhân viên vừa tạo → **Kỳ vọng:** Đã tự động có bản ghi `EmployeeSalaryConfig` với đúng template & lương cơ bản vừa nhập.

### Kịch bản 2.3 — Tự động Pre-fill khi Tạo Hợp đồng (`/employees/contracts/create`)
1. Vào `/employees/contracts/create`, chọn nhân viên `Part Time User` (`part_time`).
2. Nhìn mục **Thông tin lương** → **Kỳ vọng:** Ô `Mẫu phiếu lương áp dụng` tự điền `Standard Part-Time` kèm badge `Gợi ý mặc định`, và công tắc `Đồng bộ Cấu hình lương NV` đang bật.
3. Đổi sang nhân viên `Employee User` (`employee`) → tự đổi gợi ý sang `Standard Full-Time`.

---

## 3. Test Payroll Core — Chống trùng NV, Ma trận Excel & Audit Trail

- **Tài khoản cần dùng:**
  - **Khuyến nghị 2 acc:** `hr_manager` (tạo, sửa công thức, gửi duyệt) + `general_manager` (phê duyệt / từ chối / thanh toán `PAID`) để test luôn phân quyền RBAC!
  - *(Hoặc dùng 1 acc `admin` nếu chỉ muốn test logic tính toán.)*

### Kịch bản 3.1 — Chống trùng nhân viên trong cùng kỳ (`/payroll/list`)
1. Đăng nhập `hr_manager` → bấm **Tạo bảng lương** → chọn **Tháng 10/2026** (kỳ đã có bảng lương `APPROVED` của 12 NV), Scope = `Toàn công ty (ALL)`.
   - **Kỳ vọng:** Preview báo **`0` nhân viên đủ điều kiện** và liệt kê **12 nhân viên đã bị tự động bỏ qua** vì đã thuộc *"Bảng lương tháng 10/2026"*. Nút tạo bị vô hiệu hóa.
2. Đổi sang **Tháng 11/2026**, Scope = `Theo lịch làm việc (WORK_SCHEDULE_TYPE)` → chọn **`FULL_TIME`**, đặt tên *"Bảng lương Full-Time T11/2026"*.
   - **Kỳ vọng:** Preview chỉ lấy nhóm nhân viên Full-time (không có `Part Time User`). Bấm **Khởi tạo bảng lương**.
3. Mở lại **Tạo bảng lương** cho **Tháng 11/2026**:
   - Nếu chọn Scope = `Danh sách nhân viên cụ thể (EMPLOYEES)` → các NV đã nằm trong *"Bảng lương Full-Time T11/2026"* bị **ẩn/khóa không cho tick** kèm chú thích đã thuộc bảng lương nào.
   - Nếu chọn Scope = `Toàn công ty (ALL)` → preview tự động **chỉ lấy 1 nhân viên còn lại (`Part Time User`)** và báo đã tự động bỏ qua 11 NV Full-time! Tạo luôn bảng này (hoặc xóa bảng FT rồi tạo 1 bảng `ALL` chung cả FT + PT để test cột union!).

### Kịch bản 3.2 — Ma trận Excel, Cột Union, Formula Bar & Deep-link URL
1. Tạo 1 bảng lương **Tháng 11/2026** với Scope = `ALL` (gồm cả 11 NV Full-time + 1 NV Part-time).
2. Click mở bảng lương → **Kỳ vọng:**
   - URL đổi sang `/payroll/list/<id>` (thử bấm **F5 reload trang** → vẫn mở đúng bảng lương đó!).
   - Bảng ma trận hiển thị đủ cột union (cả các cột FT lẫn cột `Lương dự án bán thời gian` của PT).
   - Ở dòng nhân viên Full-time, cột `Lương dự án bán thời gian` hiển thị **`—`**; ở dòng `Part Time User`, các cột không có trong mẫu PT hiển thị **`—`**.
   - Cuộn ngang bảng → cột sticky **`Thực nhận`** bên phải có **nền đục rõ nét**, không bị đè chữ xuyên qua.
   - Tổng hàng **Footer** của `Thu nhập`, `Khấu trừ`, `Net`, `Tạm ứng`, `Thực nhận` khớp tuyệt đối 100% với 5 thẻ KPI ở Header.

### Kịch bản 3.3 — Sửa công thức cột/ô (Không sửa thẳng số) & Audit Log
1. Click vào 1 ô công thức (vd ô `Phụ cấp ăn trưa` của `Employee User`):
   - **Formula Bar** phía trên hiển thị đúng vị trí (`Employee User › Phụ cấp ăn trưa`) và công thức `fx`.
   - Bấm **`Xem đầu vào`** → mở bảng `systemContextSnapshot` hiển thị đầy đủ các số liệu gốc (`baseSalary`, `actualWorkingDays`, `overtimeMinutes`, `lateMinutes`…).
2. Bấm **Sửa công thức** trên ô đó:
   - Thử nhập lý do ngắn dưới 5 ký tự → bị chặn.
   - Đổi công thức thành `mealAllowanceDefault + 300000`, nhập lý do *"Hỗ trợ thêm tiền ăn ca dự án gấp"*, bấm Lưu.
   - **Kỳ vọng:**
     - Ô đó cộng thêm `300.000 ₫` và xuất hiện **chấm cam ở góc trên phải**.
     - Hover chuột vào ô/chấm cam → tooltip hiện rõ **tên người sửa + lý do sửa gần nhất**.
     - Hàng tổng Footer + KPI Header tự động cộng thêm đúng `300.000 ₫` (và nếu sửa 1 cột **chịu thuế** như `actualBaseSalary`, cột `Thuế TNCN (pit)` cũng tự nhảy lại!).
3. Thử click vào **tiêu đề cột** `Phụ cấp đi lại` → sửa công thức cả cột thành `transportAllowanceDefault + 100000` (kèm lý do) → tất cả nhân viên có cột này đồng loạt nhảy số (trừ ô nào đã có override riêng).
4. Bấm **Lịch sử sửa (`Audit Log`)** → kiểm tra đầy đủ bản ghi `GENERATED`, `CELL_FORMULA_UPDATED`, `COLUMN_FORMULA_UPDATED` với công thức cũ/mới, giá trị cũ/mới, người thực hiện, thời gian và lý do.
5. Bấm **Tính lại (`Recalculate`)** (nhập lý do) → dữ liệu chấm công/cấu hình được nạp lại mà vẫn bảo toàn các công thức đã ghi đè.

### Kịch bản 3.4 — Vòng đời duyệt tách quyền (`hr_manager` ↔ `general_manager`)
1. Với `hr_manager`: bấm **Gửi duyệt** (`DRAFT → PENDING_APPROVAL`) → xác nhận nút **Sửa công thức** và **Tính lại** bị khóa. `hr_manager` **không thấy** nút Phê duyệt.
2. Đăng nhập `general_manager`: mở `/payroll/list/<id>`:
   - Thử bấm **Từ chối** (nhập lý do *"Kiểm tra lại phụ cấp đi lại"*) → trạng thái về `REJECTED`.
   - Quay lại `hr_manager` → bấm **Mở lại nháp (`Reopen`)** → về `DRAFT`, chỉnh lại nếu cần, rồi **Gửi duyệt** lại.
   - Quay lại `general_manager` → bấm **Phê duyệt** (`APPROVED`), rồi bấm **Xác nhận đã thanh toán** (`PAID`).

---

## 4. Test `Apply` — Khoản Thưởng / Phạt Phát sinh

- **Tài khoản cần dùng:** `admin` hoặc `hr_manager` *(1 acc)*
- **Đường dẫn:** `/payroll/adjustments`

### Kịch bản 4.1 — Auto-Sync vào bảng lương `DRAFT` + Kiểm tra Thuế TNCN (`isTaxable`)
> **Điều kiện:** Đang có 1 bảng lương `DRAFT` cho **Tháng 11/2026** (ghi nhớ trước con số `Thuế TNCN (pit)` và `Tổng Thực nhận` của `Employee User` hoặc `Admin User`).

1. Vào `/payroll/adjustments` → bấm **Tạo khoản phát sinh**.
2. Điền:
   - Tên: `Thưởng KPI T11` | Kỳ: **Tháng 11/2026** | Loại: `Thưởng (+)` | **BẬT `Chịu thuế TNCN`** (`isTaxable = true`).
   - Công thức Excel: `ROUND(baseSalary * 0.2, 0)` (20% lương cơ bản).
   - Phạm vi: `Toàn công ty (ALL)` | Lý do: *"Thưởng hoàn thành sprint T11"*.
3. Bấm **Kiểm tra & Xem trước** → **Kỳ vọng:** Hiện số NV khớp, giá trị mẫu, và dòng màu xanh: **`Sẽ tự động đồng bộ vào: Bảng lương tháng 11/2026 (...)`**.
4. Bấm **Lưu & Áp dụng** → mở lại bảng lương T11/2026:
   - **Kỳ vọng:** Xuất hiện thêm cột `Thưởng KPI T11` trên ma trận Excel, **cột `Thuế TNCN (pit)` tự tăng theo** (vì `isTaxable = true`), KPI Header tự rollup lại, và trong `Audit Log` có dòng `ADJUSTMENT_SYNCED`.
5. **Test nút Sửa khoản phát sinh:**
   - Quay lại `/payroll/adjustments`, bấm icon **Bút chì (Sửa)** (hoặc click dòng) trên `Thưởng KPI T11` → **TẮT `Chịu thuế TNCN`** (`isTaxable = false`), bấm **Cập nhật & Đồng bộ**.
   - Mở lại bảng lương T11/2026 → **Kỳ vọng:** Cột `Thưởng KPI T11` giữ nguyên số tiền, nhưng cột `Thuế TNCN (pit)` **giảm trở về mức ban đầu**!
6. **Test Xóa khoản phát sinh:**
   - Bấm icon **Thùng rác (Xóa)** trên `Thưởng KPI T11` → mở lại bảng lương T11/2026 → cột biến mất hoàn toàn và tổng Header quay về đúng như cũ.

### Kịch bản 4.2 — Chặn `409 Conflict` trên kỳ lương đã khóa sổ
1. Bấm **Tạo khoản phát sinh**, chọn kỳ **Tháng 10/2026** (kỳ đã `APPROVED`), Phạm vi = `ALL`, công thức `500000`.
2. Bấm **Kiểm tra & Xem trước** → **Kỳ vọng:** Hiện cảnh báo đỏ *"Kỳ này có bảng lương đã khóa sổ: Bảng lương tháng 10/2026"* và vô hiệu hóa nút Lưu (nếu gọi API trực tiếp BE cũng chặn `409 Conflict`).

---

## 5. Test `Advance` — Tạm ứng lương, Auto-Offset Rollover & Công nợ

- **Tài khoản cần dùng:** **CẦN 2–3 ACC:**
  - `employee` (tự gửi đơn cá nhân & kiểm tra phiếu lương)
  - `hr_manager` (tạo đợt công ty)
  - `general_manager` hoặc `admin` (duyệt, giải ngân, thanh toán bảng lương `PAID`, tất toán ngoài bảng lương)

```mermaid
flowchart LR
    E["1. employee\nGửi đơn tạm ứng"] --> GM["2. general_manager / admin\nDuyệt -> Giải ngân"]
    GM --> SYNC["3. Auto-sync vào Payroll DRAFT\n(SalaryAdvanceDeduction = RESERVED)"]
    SYNC --> PAY["4. Chốt PAID bảng lương\n(RESERVED -> CONFIRMED, trừ remainingAmount)"]
    PAY --> ROLL["5. Nếu Net < Nợ -> PARTIALLY_DEDUCTED\nTự rollover sang kỳ sau!"]
```

### Kịch bản 5.1 — Luồng Tạm ứng Cá nhân + Soft-Warning hạn mức + Auto-sync vào `DRAFT`
1. **Đăng nhập `employee`** → vào `/payroll/advances`:
   - Xác nhận chỉ thấy tab **`Tạm ứng của tôi`** (không thấy các tab quản trị HR).
   - Bấm **Xin tạm ứng cá nhân**:
     - Nhập số tiền = **`3000000`**, Kỳ bắt đầu trừ = **Tháng 11/2026**, Lý do = *"Ứng chi phí gia đình"*.
     - Bấm **Gửi đơn** → đơn hiện ở trạng thái `Chờ duyệt` (có nút `Hủy đơn`).
     - *(Thử tạo thêm 1 đơn nháp nữa rồi bấm `Hủy đơn` để verify hủy thành công khi còn `PENDING`.)*
2. **Đăng nhập `general_manager` (hoặc `admin`)** → vào `/payroll/advances` → tab **`Quản lý tất cả`**:
   - Kiểm tra ngay dưới tên `Employee User` có hiện **`LCB: ...`** (lương cơ bản hiện tại).
   - *(Thử gửi 1 đơn có số tiền > 50% hoặc > 100% LCB để thấy badge cảnh báo vàng **`Tổng nợ dự kiến vượt 50% / vượt lương cơ bản`** hiện ngay trên dòng duyệt!)*
   - Bấm **`Duyệt`** → trạng thái đổi sang `Đã duyệt` (lúc này bảng lương T11 vẫn **chưa trừ** vì chưa giải ngân!).
   - Bấm **`Giải ngân`** → trạng thái đổi sang `Đã giải ngân`.
3. **Kiểm tra Auto-Sync vào bảng lương `DRAFT` T11/2026:**
   - Mở `/payroll/list` → mở bảng lương `DRAFT` Tháng 11/2026.
   - Xem dòng `Employee User`:
     - Cột `Thu nhập`, `Khấu trừ`, `BHXH`, `Thuế TNCN`, `Lương Net` **KHÔNG đổi** (đúng quy tắc trừ sau Net).
     - Cột **`Tạm ứng`** tự động hiện `-3.000.000 ₫`.
     - Cột **`Thực nhận`** = `Lương Net - 3.000.000 ₫`.
     - KPI Header `Tạm ứng đã trừ` & `Tổng Thực nhận` cập nhật khớp 100%.

### Kịch bản 5.2 — Test FIFO Auto-Offset Rollover qua 2 kỳ (Không bao giờ âm lương!)
1. **Đăng nhập `employee`** gửi thêm 1 đơn tạm ứng số tiền **LỚN HƠN lương Net** của mình (vd **`30000000`**, bắt đầu trừ **Tháng 11/2026**).
2. **Đăng nhập `admin` (hoặc `general_manager`)** → Duyệt & Giải ngân khoản `30.000.000 ₫` này.
3. Mở bảng lương `DRAFT` **Tháng 11/2026**, xem dòng `Employee User`:
   - **Kỳ vọng:** Cột `Tạm ứng` chỉ trừ tối đa bằng đúng `Lương Net` (ví dụ `14.200.000 ₫`), **`Thực nhận = 0 ₫`** (tuyệt đối không âm!).
4. Chuyển bảng lương **Tháng 11/2026** qua: `Gửi duyệt → Phê duyệt → Xác nhận đã thanh toán (PAID)`.
5. Vào `/payroll/advances` kiểm tra khoản tạm ứng của `Employee User`:
   - Khoản `3.000.000 ₫` cũ hơn (FIFO) chuyển thành **`Đã trừ hết (FULLY_DEDUCTED)`**, `Còn nợ = 0 ₫`.
   - Khoản `30.000.000 ₫` chuyển thành **`Trừ một phần (PARTIALLY_DEDUCTED)`**, `Còn nợ = 30.000.000 - (Net T11 - 3.000.000)`.
6. Tạo bảng lương mới cho **Tháng 12/2026** (`DRAFT`):
   - **Kỳ vọng:** Hệ thống **tự động kéo phần nợ dư còn lại** của `Employee User` vào trừ tiếp ở kỳ T12/2026!
   - *(Test thêm Xóa nháp `DRAFT` T12/2026 → xác nhận `Còn nợ` của khoản tạm ứng **không bị hỏng/không bị trừ nhầm** vì bản ghi chỉ mới ở trạng thái `RESERVED`!)*

### Kịch bản 5.3 — Luồng Đợt Tạm ứng Công ty (`COMPANY_BATCH`)
1. Đăng nhập `admin` (hoặc `hr_manager`) → `/payroll/advances` → bấm **Tạo đợt tạm ứng công ty**.
2. Nhập: Tên = `Ứng lương giữa tháng 12`, Kỳ trừ = `12/2026`, Công thức = `ROUND(baseSalary * 0.3, 0)`, Phạm vi = `FULL_TIME`, Lý do = *"Ứng lương kỳ 1"*.
3. Bấm **Tính thử danh sách** → kiểm tra số NV khớp và tổng tiền dự kiến.
4. Bấm **Tạo đợt tạm ứng** → sang tab **`Đợt tạm ứng công ty`** → bấm **`Giải ngân cả đợt`** (bằng `general_manager`/`admin`) → xác nhận toàn bộ các khoản ứng trong đợt đồng loạt chuyển `DISBURSED`.

### Kịch bản 5.4 — Cảnh báo công nợ NV nghỉ việc & Tất toán ngoài bảng lương
1. Chọn 1 nhân viên đang có khoản tạm ứng `DISBURSED` (còn dư nợ > 0), vào quản lý nhân sự đổi trạng thái nhân viên đó sang **`TERMINATED`**.
2. Quay lại `/payroll/advances` → **Kỳ vọng:**
   - Banner đỏ cảnh báo công nợ nhân viên nghỉ việc xuất hiện ở đầu trang.
   - Mở tab **`Công nợ nghỉ việc`** → thấy nhân viên đó kèm dư nợ còn lại.
   - Bấm **`Tất toán ngoài bảng lương`** → khoản nợ đóng về `0 ₫` (`FULLY_DEDUCTED`), biến mất khỏi danh sách cảnh báo.

---

## 6. Test Góc nhìn Nhân viên (`employee` & `part_time`)

- **Tài khoản cần dùng:** `employee` và `part_time` *(2 acc riêng)*
- **Đường dẫn:** `/payroll/my-payslips`

1. **Đăng nhập `employee`:**
   - Vào `/payroll/my-payslips`, chọn kỳ lương vừa `APPROVED` / `PAID` (Tháng 10 hoặc Tháng 11/2026).
   - Kiểm tra card tổng quan hiển thị rõ: `Thu nhập`, `Khấu trừ`, `Lương Net`, `Tạm ứng cấn trừ`, **`Thực nhận`**.
   - Kiểm tra 4 tab nằm gọn trên 1 hàng, không bị rớt dòng hay cắt chữ:
     - `Công theo ngày`
     - `Thu nhập` (mỗi dòng có nhãn công thức `fx = ...`)
     - `Khấu trừ` (gồm BHXH, BHYT, BHTN, Thuế TNCN lũy tiến kèm `fx = ...`)
     - **`Tạm ứng`** (hiện danh sách các khoản ứng đã cấn trừ trong kỳ, trạng thái `Tạm giữ` vs `Đã chốt trừ`, và dư nợ còn lại).
   - Xác nhận `employee` không thể truy cập `/payroll/list` hay `/payroll/salary-components` (bị chặn theo RBAC).
2. **Đăng nhập `part_time`:**
   - Vào `/payroll/my-payslips` → kiểm tra phiếu lương dùng đúng công thức `partTimeProjectSalary` qua HyperFormula. Nếu có log `SpentTime` dự án đã duyệt trong kỳ, kiểm tra thêm tab **`Dự án (PT)`** hiển thị đúng từng dự án, đơn giá/giờ, giờ thường, giờ OT.

---

## 7. Checklist kiểm tra nhanh sau khi test xong

- [ ] Không còn bất kỳ chữ/menu/API nào gọi `salary-variables`.
- [ ] Gõ công thức Excel **không cần dấu `=`** ở cả 5 nơi (`SalaryComponent`, `PayslipTemplate`, `PayrollAdjustment`, `SalaryAdvanceBatch`, Formula Bar, `LeavePolicySettings`).
- [ ] Mọi con số trên KPI Header `Payroll` khớp 100% với tổng hàng Footer của bảng `Payslip`.
- [ ] Không có cách nào sửa cứng số liệu kết quả mà không qua công thức + lý do + `PayrollAuditLog`.
- [ ] Không bao giờ tạo trùng 2 bảng lương active cho cùng 1 nhân viên trong cùng `periodMonth/periodYear`.
- [ ] `TakeHomePay = NetSalary - TotalAdvanceDeducted` luôn `>= 0`; tạm ứng không làm thay đổi BHXH hay Thuế TNCN.
- [ ] Không có lỗi đỏ nào trong Chrome DevTools Console và Network tab (`>= 400`, trừ các case cố tình test chặn lỗi `409`/`400`).
