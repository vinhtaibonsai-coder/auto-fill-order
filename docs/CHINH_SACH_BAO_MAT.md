# CHÍNH SÁCH BẢO VỆ DỮ LIỆU CÁ NHÂN (PRIVACY POLICY)
> **Dự án:** Auto Fill Order (Tiện ích hỗ trợ bóc tách đơn hàng & tự động điền form vận chuyển)  
> **Phiên bản:** 1.0 · **Ngày ban hành:** 04/11/2026  
> **Căn cứ pháp lý:** Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15, Nghị định số 356/2025/NĐ-CP, Luật Giao dịch điện tử số 20/2023/QH15, và Chính sách dữ liệu người dùng của Chrome Web Store.  
> *Lưu ý: Đây là bản dự thảo chính sách bảo vệ dữ liệu cá nhân được đối chiếu trực tiếp từ mã nguồn thực tế của dự án. Khuyến nghị chủ sở hữu dự án rà soát lại các trường thông tin nội bộ `[ĐIỀN: ...]` trước khi công bố chính thức.*

---

## 1. Chúng tôi là ai (Bên kiểm soát dữ liệu)
Đơn vị phát triển và vận hành tiện ích **Auto Fill Order** (sau đây gọi là "Chúng tôi") là bên kiểm soát dữ liệu cá nhân đối với các thông tin được xử lý thông qua tiện ích mở rộng trình duyệt (Browser Extension) và hệ thống hỗ trợ quản lý đơn hàng liên kết.

- **Tên đơn vị / Chủ sở hữu:** [ĐIỀN: Tên Công ty / Hộ kinh doanh / Nhóm tác giả, ví dụ: Stomsa Software]
- **Mã số doanh nghiệp / Hộ kinh doanh:** [ĐIỀN: Mã số thuế hoặc ĐKKD nếu có]
- **Địa chỉ liên hệ:** [ĐIỀN: Địa chỉ trụ sở / văn phòng]
- **Hotline hỗ trợ:** 0935 011 695
- **Email tiếp nhận yêu cầu về dữ liệu cá nhân:** [ĐIỀN: Email chính thức, ví dụ: privacy@autofillorder.vn]

<!-- Căn cứ: điểm b khoản 2 Điều 9 Luật 91/2025/QH15: người dùng phải biết rõ bên kiểm soát dữ liệu khi đồng ý. -->

---

## 2. Dữ liệu thu thập và mục đích xử lý
Dự án được thiết kế theo triết lý **Ưu tiên xử lý cục bộ (Local-First Offline Processing)**. Thuật toán bóc tách đơn hàng thông thường chạy 100% bằng biểu thức chính quy (RegEx) và từ điển địa giới hành chính Việt Nam lưu ngay trong bộ nhớ trình duyệt của người dùng, không truyền gửi dữ liệu ra máy chủ bên ngoài trừ khi người dùng chủ động yêu cầu các tính năng AI đám mây hoặc đồng bộ Shop.

Dưới đây là các loại dữ liệu được tiện ích xử lý dựa trên bằng chứng mã nguồn thực tế:

| Loại dữ liệu | Nguồn thu thập trong mã nguồn | Mục đích xử lý | Nơi lưu trữ / Xử lý |
|---|---|---|---|
| **Họ tên người nhận** | Ô nhập liệu `rawOrderText`, dán clipboard, ảnh chụp màn hình | Tự động điền vào trường Người nhận trên cổng bưu điện (VNPost, J&T, ViettelPost, GHTK) | Cục bộ trên máy (`chrome.storage.local`) & Cloud DB của Shop nếu bật đồng bộ |
| **Số điện thoại người nhận** | Văn bản thô, ảnh đơn hàng, DOM bưu điện | Điền thông tin liên hệ bưu gửi, tra cứu lịch sử đơn khách hàng cũ để cảnh báo bom hàng | Cục bộ (`chrome.storage.local`) & Cloud DB Shop |
| **Địa chỉ nhận hàng (Tỉnh, Huyện, Xã, Số nhà)** | Văn bản dán, ảnh hóa đơn, bảng tra cứu địa chỉ 63 tỉnh thành | Chuẩn hóa đơn vị hành chính 2 cấp (2025) và 3 cấp, tự động chọn dropdown trên website bưu điện | Bộ nhớ cục bộ trình duyệt; chuyển AI Gateway khi người dùng bấm "Thẩm định AI" |
| **Tiền thu hộ (COD) & Mã đơn hàng** | Văn bản đơn, trích xuất số tiền, bảng đối chiếu COD | Tự động điền số tiền thu hộ, đối soát rủi ro chênh lệch tiền thu hộ trước khi tạo đơn | Cục bộ máy người dùng & cơ sở dữ liệu `submitted_orders` |
| **Hình ảnh hóa đơn / Tin nhắn chụp màn hình** | File tải lên hoặc ảnh dán từ clipboard (`handlePastedImageFile`) | Đọc chữ và nhận diện cấu trúc đơn hàng qua công nghệ Gemini Vision OCR | Bộ nhớ tạm Base64, gửi tới Google Gemini API qua kết nối mã hóa HTTPS |
| **Thông tin người gửi (Tài khoản bưu cục)** | Form người gửi trên web hãng hoặc cấu hình Shop | Lưu thông tin kho gửi phục vụ in phiếu gửi nhiệt (Thermal Shipping Label) | `chrome.storage.local` (khóa `carrier_accounts`) |
| **Thông tin tài khoản & Thiết bị sử dụng** | `device_id`, `staff_name`, mã PIN, phiên đăng nhập Supabase | Phân quyền nhân viên, bảo vệ an toàn dữ liệu nội bộ giữa các Shop | Supabase Cloud Database & `chrome.storage.local` |

Chúng tôi cam kết không sử dụng dữ liệu của khách hàng cho bất kỳ mục đích thương mại hoặc quảng cáo nhắm mục tiêu nào ngoài các mục đích vận hành nghiệp vụ nêu trên.

<!-- Căn cứ: Điều 9 khoản 2 điểm a và khoản 4 điểm a Luật 91/2025/QH15. -->

---

## 3. Dữ liệu cá nhân nhạy cảm
Căn cứ khoản 1 Điều 4 Nghị định số 356/2025/NĐ-CP, tiện ích có xử lý một số trường thông tin thuộc danh mục dữ liệu cá nhân nhạy cảm:
- **Thông tin tài chính / Tiền thu hộ (COD):** Số tiền thanh toán đơn hàng khi giao nhận. Dữ liệu này chỉ phục vụ việc điền vào biểu mẫu vận chuyển và đối chiếu dòng tiền bán hàng của chính chủ Shop.
- **Địa chỉ chi tiết nơi ở:** Thông tin địa chỉ cụ thể phục vụ mục đích chuyển phát hàng hóa tận tay người tiêu dùng.

Chúng tôi áp dụng các biện pháp bảo vệ tăng cường đối với dữ liệu nhạy cảm: chỉ đọc trong phiên làm việc, lưu trữ phân tách theo từng cửa hàng (Multi-Tenant Isolation qua PostgreSQL Row Level Security), và có cơ chế cảnh báo kiểm duyệt kép (Bảng Xét Duyệt Đơn) trước khi dữ liệu được gửi lên hãng vận chuyển.

<!-- Căn cứ: Điều 2 khoản 3 Luật 91/2025/QH15, khoản 1 Điều 4 và khoản 4 Điều 6 NĐ 356/2025/NĐ-CP. -->

---

## 4. Bên thứ ba nhận dữ liệu (Sub-processors)
Tiện ích tương tác và chuyển tiếp dữ liệu tới các bên thứ ba sau đây nhằm phục vụ việc hoàn tất đơn hàng:

| Bên nhận dữ liệu | Dữ liệu chia sẻ | Lý do chia sẻ | Biện pháp bảo vệ |
|---|---|---|---|
| **Các hãng chuyển phát (VNPost, J&T Express, ViettelPost, GHTK)** | Họ tên, SĐT, địa chỉ người nhận, COD, khối lượng, ghi chú | Điền biểu mẫu và phát hành mã vận đơn theo chỉ định của người dùng | Truyền trực tiếp từ trình duyệt của người dùng qua giao thức HTTPS của chính website bưu điện |
| **Supabase Inc. (Hạ tầng Máy chủ & Cơ sở dữ liệu)** | Dữ liệu tài khoản shop, đơn hàng đã lưu, cấu hình địa chỉ | Lưu trữ đám mây đồng bộ nhiều thiết bị cho Shop | Mã hóa đường truyền SSL/TLS, mã hóa tại chỗ (AES-256), phân quyền Row Level Security (RLS) |
| **Google LLC (Google Cloud / Gemini Vision API)** | Đoạn văn bản địa chỉ phức tạp hoặc ảnh chụp đơn hàng | Nhận diện chữ viết tay/ảnh mờ và chuẩn hóa địa giới hành chính | Gọi API bảo mật qua AI Gateway, tuân thủ chính sách không sử dụng dữ liệu khách hàng để huấn luyện AI |
| **Groq Inc. (Hạ tầng LPU Inference)** | Đoạn text địa chỉ cần chuẩn hóa ngôn ngữ tự nhiên | Tăng tốc độ suy luận chuẩn hóa địa chỉ | Gọi API mã hóa HTTPS chỉ khi người dùng kích hoạt thẩm định AI |

**Cam kết:** Chúng tôi tuyệt đối **KHÔNG BÁN**, không trao đổi và không cung cấp dữ liệu cá nhân của khách hàng cho bất kỳ bên môi giới dữ liệu hoặc mạng lưới quảng cáo nào (Tuân thủ nghiêm ngặt Điều 7 khoản 6 Luật 91/2025/QH15).

---

## 5. Lưu trữ và chuyển dữ liệu ra nước ngoài
1. **Lưu trữ cục bộ:** Dữ liệu lịch sử đơn hàng, danh bạ khách hàng lưu trên máy tính của bạn thông qua API `chrome.storage.local` của trình duyệt. Bạn có toàn quyền xóa bỏ dữ liệu này bất cứ lúc nào thông qua tính năng "Dọn dẹp bộ nhớ" hoặc gỡ tiện ích khỏi trình duyệt.
2. **Chuyển dữ liệu xuyên biên giới:** Khi sử dụng các dịch vụ đám mây (Supabase Cloud) hoặc trí tuệ nhân tạo (Google Gemini, Groq), dữ liệu đơn hàng có thể được xử lý tạm thời trên hệ thống máy chủ của các đối tác này đặt tại nước ngoài (ví dụ: Singapore, Hoa Kỳ). Việc này thuộc diện chuyển dữ liệu cá nhân xuyên biên giới theo Điều 20 khoản 1 Luật 91/2025/QH15.
3. **Thời hạn lưu trữ:**
   - Dữ liệu bóc tách tạm thời trên bộ nhớ RAM: Hủy ngay sau khi hoàn thành phiên xử lý đơn hàng hoặc khi người dùng bấm "Xóa" / tải lại trang.
   - Dữ liệu đơn đã lưu trên hệ thống của Shop: Lưu trữ cho đến khi chủ Shop chủ động thực hiện thao tác xóa, yêu cầu hủy tài khoản, hoặc sau [ĐIỀN: ví dụ 24 tháng] kể từ giao dịch gần nhất để phục vụ đối soát khiếu nại giao nhận.

<!-- Căn cứ: Điều 14 khoản 1 điểm b, Điều 20 khoản 1 Luật 91/2025/QH15. -->

---

## 6. Cookie và Lưu trữ Trình duyệt
- **Không sử dụng Cookie quảng cáo / theo dõi:** Tiện ích **không** sử dụng bất kỳ cookie theo dõi hành vi, không sử dụng Google Analytics, Facebook Pixel, hay các mã theo dõi thương mại trên giao diện tiện ích.
- **Lưu trữ kỹ thuật nội bộ:** Tiện ích chỉ sử dụng cơ chế lưu trữ trình duyệt `chrome.storage.local` và `localStorage` nhằm mục đích kỹ thuật thiết yếu:
  - Lưu trữ khóa bảo mật phiên đăng nhập (`vnpost_session`).
  - Lưu trữ cấu hình giao diện (chế độ Sáng/Tối, vị trí ghim panel).
  - Cache từ điển địa chỉ hành chính nhằm tăng tốc độ tải và tiết kiệm tài nguyên mạng.

---

## 7. Quyền của chủ thể dữ liệu & Thời hạn xử lý yêu cầu
Căn cứ Điều 4 Luật 91/2025/QH15 và Điều 5 Nghị định số 356/2025/NĐ-CP, bạn và khách hàng của bạn có đầy đủ các quyền hợp pháp sau:
1. **Quyền được biết:** Biết rõ loại dữ liệu, mục đích, cách thức và các bên liên quan đến việc xử lý dữ liệu.
2. **Quyền đồng ý, không đồng ý và rút lại sự đồng ý:** Bạn có quyền tắt tính năng Thẩm định AI trong Cài đặt để hoạt động 100% Offline.
3. **Quyền xem, chỉnh sửa hoặc yêu cầu chỉnh sửa dữ liệu:** Trực tiếp chỉnh sửa các trường thông tin trên Panel hoặc yêu cầu sửa đổi trong hệ thống quản trị Shop.
4. **Quyền yêu cầu xóa dữ liệu ("Quyền được quên"):** Xóa toàn bộ lịch sử đơn hàng cục bộ hoặc yêu cầu xóa dữ liệu định danh trên Cloud.
5. **Quyền hạn chế xử lý dữ liệu và phản đối xử lý dữ liệu.**
6. **Quyền khiếu nại, tố cáo và khởi kiện theo quy định pháp luật.**

### Quy trình và thời hạn tiếp nhận giải quyết yêu cầu:
Để thực hiện các quyền trên, bạn có thể gửi yêu cầu bằng văn bản hoặc thư điện tử đến email: **[ĐIỀN: privacy@autofillorder.vn]** hoặc thao tác trực tiếp tại trang Cài Đặt của tiện ích. Chúng tôi tuân thủ nghiêm ngặt thời hạn quy định tại Điều 5 Nghị định số 356/2025/NĐ-CP:
- **Trong vòng 02 ngày làm việc:** Tiếp nhận, xác nhận bằng văn bản/email và hướng dẫn thủ tục cho người yêu cầu.
- **Trong vòng 10 ngày** (tối đa 15 ngày nếu cần phối hợp với bên thứ ba): Đáp ứng yêu cầu xem, chỉnh sửa hoặc cung cấp bản sao dữ liệu cá nhân.
- **Trong vòng 15 ngày** (tối đa 20 ngày nếu cần phối hợp bên thứ ba): Thực hiện yêu cầu rút lại sự đồng ý, hạn chế hoặc phản đối xử lý dữ liệu.
- **Trong vòng 20 ngày** (tối đa 30 ngày nếu cần phối hợp bên thứ ba): Tiến hành xóa vĩnh viễn dữ liệu cá nhân theo yêu cầu hợp lệ.

<!-- Căn cứ: Điều 4, Điều 10 Luật 91/2025/QH15; Điều 5 khoản 2, 3, 4 NĐ 356/2025/NĐ-CP. -->

---

## 8. Bảo vệ dữ liệu trẻ em
Tiện ích Auto Fill Order là công cụ nghiệp vụ chuyên dụng phục vụ các chủ cửa hàng, nhân viên bưu cục và người bán hàng thương mại điện tử từ đủ 18 tuổi trở lên. Tiện ích không hướng tới và không cố ý thu thập, xử lý thông tin cá nhân của trẻ em. Trường hợp phát hiện dữ liệu của trẻ em bị đưa vào hệ thống ngoài ý muốn, chúng tôi sẽ tiến hành rà soát và xóa bỏ ngay lập tức theo quy định tại Điều 24 Luật 91/2025/QH15.

---

## 9. Biện pháp an toàn thông tin & Xử lý sự cố dữ liệu
1. **Biện pháp kỹ thuật:**
   - Mã hóa toàn bộ dữ liệu truyền tải qua kết nối HTTPS/WSS với chứng chỉ bảo mật cao.
   - Cơ chế xác thực phân quyền vai trò (Role-Based Access Control) và mã PIN định danh thiết bị.
   - Cơ chế cô lập hàng rào dữ liệu (Tenant Isolation) ngăn ngừa tuyệt đối rò rỉ dữ liệu giữa các Shop khác nhau.
   - Ngăn chặn hoàn toàn việc log hoặc serialize thông tin định danh cá nhân (PII) vào hệ thống telemetry đo hiệu năng.
2. **Quy trình xử lý sự cố:**
   Trường hợp xảy ra sự cố lộ lọt hoặc xâm nhập dữ liệu cá nhân trái phép, chúng tôi sẽ thực hiện thông báo bằng văn bản tới Cơ quan chuyên trách bảo vệ dữ liệu cá nhân (Bộ Công an) trong thời hạn **không quá 72 giờ** kể từ khi phát hiện sự cố theo Điều 23 khoản 1 Luật 91/2025/QH15, đồng thời phối hợp với các chủ tài khoản liên quan để khắc phục hậu quả.

---

## 10. Điều khoản thi hành & Cập nhật chính sách
Chính sách này có hiệu lực kể từ ngày công bố. Khi có sự thay đổi về tính năng, loại dữ liệu thu thập, công nghệ tích hợp hoặc quy định pháp luật điều chỉnh, chúng tôi sẽ cập nhật nội dung tại trang này và gửi thông báo trực tiếp trên giao diện tiện ích để người dùng xác nhận lại trước khi tiếp tục sử dụng.

---
*Mọi thắc mắc, đóng góp ý kiến hoặc yêu cầu hỗ trợ bảo vệ dữ liệu cá nhân, vui lòng liên hệ:*  
- **Đại diện kỹ thuật:** Stomsa (Hotline: 0935 011 695)  
- **Kênh hỗ trợ trực tuyến:** [ĐIỀN: Link nhóm Zalo hỗ trợ / Fanpage / Website]
