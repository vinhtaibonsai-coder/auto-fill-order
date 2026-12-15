# BÁO CÁO RÀ SOÁT BẢO MẬT & KỸ THUẬT — Extension "Auto Fill Order"

- **Ngày:** 07/11/2026
- **Phạm vi:** `manifest.json` / `extension/`, content script, service worker, panel/options UI, AI Gateway (Supabase Edge), chính sách quyền riêng tư.
- **Phương pháp:** đọc tĩnh toàn bộ luồng dữ liệu (parse → AI → fill → cloud), quét secret trong bundle, đối chiếu test suite sẵn có.
- **Kết quả test bảo mật hiện có:** `node --test tests/security/*.mjs` → **13/13 PASS** (RLS isolation, IDOR, secret exposure, XSS, webhook HMAC, admin audit).

> Kết luận tổng thể: kiến trúc bảo mật **tốt hơn mặt bằng chung** (AI key server-side, RLS, không `service_role` trong bundle, không `eval`/inline script). Tuy nhiên còn **2 lỗ hổng PII rò sang trang web hãng vận chuyển**, **1 bug có thể tạo đơn trùng**, và **một số khoảng trống tuân thủ Luật BVDCN 91/2025** cần xử lý trước khi phát hành rộng.

---

## MỨC ĐỘ NGHIÊM TRỌNG

| Mức | Ý nghĩa |
|---|---|
| **P0** | Rò dữ liệu cá nhân / mất toàn bộ dữ liệu / tạo sai đơn — sửa ngay |
| **P1** | Lỗ hổng bảo mật thực sự hoặc bug vận hành nghiêm trọng |
| **P2** | Rủi ro trung bình, sửa trong sprint kế tiếp |
| **P3** | Vệ sinh code / tuân thủ / trải nghiệm — sửa khi rảnh |

---

# PHẦN A — BẢO MẬT & DỮ LIỆU CÁ NHÂN

## A1. [P0] Interceptor rò toàn bộ PII đơn hàng sang scripts của trang hãng vận chuyển

**Vị trí:** `public/interceptor.js:130-135` (inject vào MAIN world qua `web_accessible_resources`)

```js
window.postMessage({
  type: 'AF_ORDER_CREATED',
  trackingCode: trackingCode,
  url: url,
  payloadDetails: payloadDetails   // receiverName, receiverPhone, receiverAddress, COD, sender*
}, '*');
```

- `interceptor.js` chạy trong **ngữ cảnh trang (MAIN world)**, nên mọi script có mặt trên `*.vnpost.vn` / `*.jtexpress.vn` (script quảng cáo, analytics, XSS, extension khác) đều có thể `window.addEventListener('message', …)` và **nhận trọn gói: họ tên, SĐT, địa chỉ chi tiết, COD, thông tin người gửi**.
- Target `' '*'` broadcast, không có bí mật chung để phân biệt người nghe hợp lệ.
- Trái với mục 8 của `public/privacy.html:264` ("Không lưu trữ PII trong log") và với nguyên tắc thu thập tối thiểu.

**Khuyến nghị (theo thứ tự ưu tiên):**
1. **Không gửi PII qua `postMessage`.** Interceptor chỉ gửi `trackingCode` (+ `url`). Phần `payloadDetails` để content script tự lấy từ DOM/request mà nó đã truy cập được.
2. Nếu buộc phải truyền payload: dùng `CustomEvent` trên `document` vẫn bị đọc — thay bằng cơ chế **nonce dùng một lần** do content script tạo (qua `chrome.storage.session` trước khi bấm gửi) để trang không giả mạo/nghe lén được.
3. Bắt buộc kiểm tra `event.origin`/`event.source` ở phía nhận (`src/runtime/content/index.js:5070` đã có `event.source !== window`, nhưng `:2700-2708` **chưa có** — cần bổ sung).

---

## A2. [P0] Shadow DOM `mode: 'open'` → trang web đọc được toàn bộ nội dung panel

**Vị trí:** `frontend/panel/panel.js:316`, `:2889`, `:4053`, `:4588`, `:4618`

```js
const root = host.shadowRoot || host.attachShadow({ mode: 'open' });
```

Host `#vnpost-autofill-shadow-host` được `appendChild` thẳng vào `document.body` của trang hãng (`panel.js:310-313`).

**Hậu quả:** script bất kỳ trên trang có thể:
- Đọc `host.shadowRoot.textContent` → toàn bộ đơn hàng đang hiển thị trong panel (tên, SĐT, địa chỉ, COD, ghi chú).
- Đọc/ghi `textarea#rawOrderText`, giả lập click nút "Tách đơn" / "Điền form".
- Gỡ host khỏi DOM → `MutationObserver` ở `content/index.js:26-34` lại inject lại → **vòng lặp remove/inject** với trang thù địch (CPU spin).

**Khuyến nghị:**
1. `attachShadow({ mode: 'closed' })`, giữ tham chiếu root trong closure của content script (không gán ra `window`).
2. Đặt `host` vào vị trí khó quan sát hơn và gắn `MutationObserver` **chỉ theo dõi host**, kèm debounce + giới hạn số lần re-inject (ví dụ max 10 lần/phút) để tránh vòng lặp.
3. Về dài hạn: render panel trong **iframe `chrome-extension://`** (isolated hoàn toàn với trang) — đây là cách duy nhất chốt chặn triệt để.

---

## A3. [P0] Bug `window.fetch` wrapper có thể **gửi request POST lần 2 → tạo đơn trùng**

**Vị trí:** `src/runtime/content/index.js:2668-2697` và `:1768-1788`

```js
try {
  const response = await origFetch(input, init);   // ← POST tạo đơn
  ...
  return response;
} catch (e) {
  return origFetch(input, init);                   // ← GỌI LẠI một lần nữa!
}
```

- Nếu lần gọi đầu tiên **thất bại mạng sau khi server đã xử lý** (timeout/reset — rất hay gặp với API bưu điện), nhánh `catch` **gửi lại đúng body đó** → **2 vận đơn cho 1 đơn hàng**, mất tiền COD thật.
- Cùng pattern ở 2 chỗ; `cleanup()` ở `:2728` cũng khôi phục `window.fetch = origFetch` nhưng `origFetch` đã bị `bind` — khôi phục đúng, không sao.

**Khuyến nghị:** xóa nhánh retry — trong `catch` hãy `throw e` (hoặc trả về `Promise.reject(e)`). Nếu muốn retry thì phải là retry **trước khi server nhận**, tức không làm được với `fetch` — nên để tầng `fetchWithRetry` (xem P2-4) xử lý với idempotency key.

---

## A4. [P1] Trang web có thể **giả mạo** sự kiện `AF_ORDER_CREATED` → bơm đơn khống vào cloud

**Vị trí:** `src/runtime/content/index.js:5070-5180` và `:2700-2708`

- Bộ nhận chỉ kiểm tra `event.source === window` (mọi script trên trang đều thỏa) + format mã vận đơn.
- Script độc hại có thể `window.postMessage({type:'AF_ORDER_CREATED', trackingCode:'VN123456789VN', payloadDetails:{...}}, '*')` → extension ghi một **bản ghi đơn hàng giả** (tên/SĐT/địa chỉ/COD tự chọn) vào `chrome.storage.local` và **đồng bộ lên Supabase Cloud của Shop**.
- `:2700` (`handleInterceptorMsg`) thậm chí **không kiểm tra `event.source`**.

**Khuyến nghị:** dùng nonce 1-lần (xem A1) hoặc chuyển sang tín hiệu chỉ content script tạo được; đồng thời validate `payloadDetails` theo schema + không nhận dữ liệu khách hàng từ message mà chỉ nhận mã vận đơn.

---

## A5. [P1] Service Worker nhận **mọi message mà không kiểm tra `sender`**

**Vị trí:** `src/runtime/service-worker/service-worker.js:562` (106 nhánh `message.action`)

- Không có `sender.id` / `sender.url` check. Hiện tại web page không gửi được `chrome.runtime.sendMessage` (không có `externally_connectable` — **tốt**), nhưng **mọi content script** trên 10 domain hãng đều có thể gọi: `clearAllCloudData`, `deleteDevice`, `deleteBulkOrdersCloud`, `pushOrder`, `fetchOrders`…
- Là phòng thủ chiều sâu: nếu một ngày có bridge `window → chrome.runtime` hoặc bug trong content script, toàn bộ API này bị lộ.

**Khuyến nghị:** thêm guard đầu hàm:

```js
const EXT_ID = chrome.runtime.id;
if (sender.id !== EXT_ID) return false;
// với các action phá hủy dữ liệu: chỉ cho phép sender.url bắt đầu bằng chrome-extension://
const destructive = new Set(['clearAllCloudData','clearCustomersCloud','deleteDevice','deleteBulkOrdersCloud', ...]);
if (destructive.has(message.action) && !String(sender.url||'').startsWith('chrome-extension://')) return false;
```

---

## A6. [P1] Token phiên + shop access key nằm trong `chrome.storage.local` → mọi content script đọc được

**Vị trí:** `src/domain/auth/auth.session.js:197` (`vnpost_session` chứa `access_token`, `refresh_token`), `service-worker.js:309-313` (`shop_access_key`)

- `chrome.storage.local` là **persistent, chia sẻ cho mọi content script** của extension trên 10 domain hãng.
- Content script có thể bị lợi dụng nếu có bug bridge (A4/A5); `refresh_token` bị đánh cắp = chiếm tài khoản lâu dài.

**Khuyến nghị:**
1. Đặt `access_token` (ngắn hạn) vào `chrome.storage.session` (tự xóa khi đóng trình duyệt), chỉ `refresh_token` ở `local` nếu thật sự cần.
2. Tách `shop_access_key` khỏi object session; chỉ SW giữ, content script nhận qua message có TTL.
3. Đã có `clearSession()` rất đầy đủ (`:246-257`) — nên áp dụng cùng danh sách key cho cả `storage.session`.

---

## A7. [P1] API key cũ của người dùng **không bao giờ được quét dọn**

**Vị trí:** `src/runtime/service-worker/service-worker.js:1590-1599`

```js
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.remove(['apiKey'], ...);   // chỉ xóa 'apiKey'
});
```

- `storage.js` vẫn còn nguyên đường đọc/ghi `groqApiKey_<user>_<shop>` (`src/application/storage.js:3,130,167,217,223,747`) và `custom_gemini_api_key` / `custom_vision_api_key` (`frontend/panel/panel.js:1913-1915`).
- Người dùng đã từng dán Groq key trước thời "AI Gateway" sẽ **giữ key đó trên đĩa vĩnh viễn** trong `chrome.storage.local` (plaintext).

**Khuyến nghị:**
1. Khi `onInstalled`, xóa sạch mọi key khớp `/^(groqApiKey|custom_gemini_api_key|custom_vision_api_key|apiKey)/`.
2. Xóa code chết: `syncApiKeyFromCloud`, `pushApiKey`/`fetchApiKey` (SW đã từ chối ở `:1093-1096`) — `storage.js:747-748,839-874`.
3. Nếu vẫn cho phép user tự mang key (đang làm ở `runVisionOcr`), phải ghi rõ key đó là **bí mật của người dùng**, lưu `chrome.storage.session` hoặc mã hóa, và chỉ giữ trong RAM.

---

## A8. [P1] AI Gateway nhận `customApiKey` từ client → dùng làm proxy gọi Google

**Vị trí:** `supabase/functions/ai-gateway/index.ts:434`, `:512` ← `service-worker.js:1363,1384,1418,1440`

- Client gửi key tùy ý, server gọi `generativelanguage.googleapis.com?key=<client key>`.
- Rủi ro: (a) biến Edge Function thành **open proxy** cho bên thứ ba dùng; (b) key của user bị log ở server-side khi lỗi (`console.error`).
- Bù lại: auth/rate-limit/quota đã làm tốt (`:338-434`, `verify_jwt=false` nhưng tự authenticate fail-closed ở `:141-290`).

**Khuyến nghị:** chỉ chấp nhận `customApiKey` khi `flags` bật tính năng "mang key riêng", giới hạn độ dài/ký tự, **không bao giờ log giá trị key**, và giới hạn số key khác nhau mỗi shop/ngày.

---

## A9. [P1] PII lọt vào console & bảng `audit_logs` trên cloud — trái với chính sách

**Vị trí:**
- `src/runtime/content/index.js:2357`, `:4724`, `:5093` — `console.warn(... data.address)` (địa chỉ giao hàng).
- `src/application/logger.js:275-284` — `Logger.error(msg, ...args)` → `JSON.stringify(args)` làm `context` → đẩy lên Supabase `audit_logs` (`:140-160`). Nếu args chứa object đơn hàng → **PII nằm trên cloud, không có TTL**.
- `logger.js:98` chỉ redact trên `message`, **không redact `metadata`** (`:110`, `:130`).

**Khuyến nghị:**
1. Bỏ địa chỉ/SĐT khỏi mọi `console.*` (chỉ giữ mã đơn, mã lỗi).
2. Áp cùng regex redact cho `metadata` và `context` trước khi lưu/đẩy lên cloud.
3. Thêm TTL/xóa `audit_logs` theo lịch (đối chiếu mục 5 chính sách).

---

## A10. [P2] `manifest.json` — rà lại permissions & web_accessible_resources

**Vị trí:** `manifest.json:7-13`, `:99-112`

| Mục | Đánh giá | Khuyến nghị |
|---|---|---|
| `clipboardRead` | Chỉ dùng cho phím tắt Ctrl+Shift+V (`content/index.js:400-407`) — đã có user gesture | **Thử bỏ**: gỡ cảnh báo "Đọc dữ liệu bạn sao chép/dán" của Chrome. Nếu bỏ được thì giữ nguyên hành vi nhờ gesture. |
| `tabs` | Dùng cho `tabs.query/sendMessage` + đọc `t.url` | Thử bỏ → gỡ cảnh báo "Đọc lịch sử duyệt web". Nếu vẫn cần lọc theo URL thì giữ (host_permissions đã bao phủ domain hãng). |
| `unlimitedStorage` | Hợp lý (lịch sử đơn + cache địa chỉ lớn) | Giữ, nhưng ghi chú justification vào `privacy.html`/hồ sơ Web Store. |
| `alarms`, `storage` | Cần thiết | Giữ. |
| **Thiếu `cookies`** | `service-worker.js:1111` gọi `chrome.cookies.getAll` nhưng manifest **không có quyền `cookies`** → luôn rơi vào nhánh "Thiếu quyền truy cập cookies" | Sửa thành **xoá code chết** (chức năng `checkCarrierSession` đang hỏng âm thầm), hoặc thêm quyền `cookies` nếu thật sự cần — cân nhắc vì cảnh báo quyền lớn. |
| `host_permissions: https://*.supabase.co/*` | Quá rộng: extension nói chuyện được với **bất kỳ project Supabase nào** | Thu hẹp thành `https://xlgovgynbsahuykyjzcx.supabase.co/*` nếu không cho phép user đổi URL; nếu cho đổi thì giữ nhưng ghi nhận rủi ro. |
| WAR `*://*.vnpost.vn/*` … | `*://` = cho cả **http://** | Đổi sang `https://` cho cả 3 entry. |
| WAR `assets/*` | Phơi 106 bundle JS cho trang hãng đọc | Giữ tối thiểu: chỉ `interceptor.js` thật sự cần WAR; `assets/*` chỉ cần nếu page-load từ extension (kiểm tra lại). |
| Không có `content_security_policy` | Mặc định MV3 (`script-src 'self'`) — **tốt** | Giữ nguyên; **không bao giờ** nới CSP. |

---

## A11. [P2] CSP gián tiếp: trang extension tải font từ Google

**Vị trí:** `extension/index.html:15`, `extension/options.html:15`, `extension/admin.html:15`

```html
<link href="https://fonts.googleapis.com/css2?family=Inter..." rel="stylesheet">
```

- MV3 không chặn `style-src` remote nên chạy được, nhưng: (1) **mở Options = gửi IP/UA của người dùng sang Google** — mâu thuẫn với `privacy.html:241` ("KHÔNG … bất kỳ mã theo dõi hành vi nào"); (2) offline/policy của Google thay đổi thì UI vỡ font; (3) tăng bề mặt supply-chain.

**Khuyến nghị:** self-host font trong `assets/fonts/` (đã có `assets/*`), xóa link Google. Không ảnh hưởng CSP `script-src`.

---

## A12. [P2] Link "Tải bản cập nhật" không kiểm tra scheme URL

**Vị trí:** `src/domain/version/version-checker.js:114` → `src/ui/options/App.jsx:857-861`, `src/ui/panel/App.jsx:803-805`

- `download_url` đọc từ bảng `release_versions` (anon **đọc** được — RLS `FOR SELECT ... anon` ở `v88_...sql:19`, ghi chỉ `is_system_admin()` — đúng) rồi render thẳng `<a href={...}>`.
- Nếu admin bị chiếm hoặc DB bị ghi, attacker đẩy `javascript:` hoặc URL tải phần mềm độc cho **mọi client**; kết hợp `is_force_update` → banner đỏ chặn UI (`App.jsx:834-849`).

**Khuyến nghị:** validate `downloadUrl` phải bắt đầu bằng `https://` trước khi render; không render nếu sai; giữ `rel="noreferrer"` (đã có).

---

## A13. [P2] `vnpost-webhook`: secret dùng chung, không rate-limit

**Vị trí:** `supabase/functions/vnpost-webhook/index.ts:209-233`

- Xác thực bằng cách so `x-vnpost-token` với cột `vnpost_api_token` trong DB (`eq` thường, không timing-safe — PostgREST nên rủi ro thực tế thấp).
- Token này **cùng là API token gọi VNPost** → nếu lọt webhook token thì l luôn API token; không có rotation/nonce/timestamp như `payment-webhook` (bản này đã làm tốt HMAC + `timingSafeEqual` + nonce + idempotency — `payment-webhook/index.ts:26-86`).
- `verify_jwt = false` (`supabase/config.toml:6-7`) + không rate-limit → dò token miễn phí (phải ≥16 ký tự, `:217`).

**Khuyến nghị:** tách `vnpost_webhook_secret` riêng (không dùng chung API token), thêm rate-limit theo IP, và đối chiếu chữ ký/ timestamp nếu VNPost hỗ trợ.

---

## A14. [P2] Tuân thủ Luật Bảo vệ dữ liệu cá nhân 91/2025 & NĐ 356/2025

`public/privacy.html` đã **rất tốt**: trích đúng Điều 4 NĐ 356 (dữ liệu nhạy cảm), Điều 20 (xuyên biên giới), Điều 23 (thông báo 72h), Điều 5 (thời hạn xử lý 2/10/15/20 ngày), liệt kê sub-processor. Còn các khoảng trống:

| # | Khoảng trung | Vị trí | Khuyến nghị |
|---|---|---|---|
| 1 | **Địa chỉ trụ sở còn placeholder**: `[ĐIỀN: Địa chỉ trụ sở / văn phòng làm việc của Shop]` | `privacy.html:167` | Bắt buộc điền — Điều 10 NĐ 356 yêu cầu xác định rõ bên kiểm soát. |
| 2 | **Không có cơ chế đồng ý (consent) lần đầu** | Không tìm thấy màn hình consent ở panel/options | Thêm dialog đồng ý tách biệt, ghi nhận thời điểm + phiên bản chính sách (`chrome.storage.local`: `dpconsent_at`, `dpconsent_version`), cho phép rút đồng ý = tắt tính năng AI. |
| 3 | **Chính sách chỉ liên kết từ 1 trang sâu** | `src/ui/options/pages/AISettings/AISettings.jsx:668` | Đặt link "Chính sách bảo mật & Điều khoản" ở **màn hình đăng nhập + panel**, không chỉ AISettings. |
| 4 | **Không có cơ chế thực thi quyền của chủ thể dữ liệu cuối** (khách hàng của Shop) | Customer Hub có xóa theo shop, không có luồng "khách hàng yêu cầu xóa" có SLA | Thêm nút/luồng xử lý yêu cầu ghi lại thời hạn 2/10/15/20 ngày như chính sách đã hứa. |
| 5 | **Chính sách nói "không lưu PII trong log" nhưng code làm ngược** | A9 | Sửa code cho khớp chính sách (ưu tiên) — không sửa chính sách cho khớp code. |
| 6 | **Không nêu thời hạn lưu cụ thể** cho dữ liệu trên máy & cloud | `privacy.html:237` ("theo thời gian quản trị của chủ Shop") | Định danh thời hạn (vd: 24 tháng) + nút "Dọn dẹp" đã có sẵn (`DatabaseManager.jsx`) → đưa lên UI dễ thấy. |
| 7 | **Hồ sơ xử lý dữ liệu xuyên biên giới (Điều 20)** mới chỉ ghi nhận trong chính sách | `privacy.html:236` | Chuẩn bị Bản đánh giá tác động & nộp A05 khi đạt ngưỡng; ghi rõ danh sách nước nơi Supabase/Google/Groq đặt máy chủ. |
| 8 | **Device fingerprint** (`hardwareConcurrency`, `deviceMemory`, UA, languages, connection) | `src/domain/device/device.telemetry.js:158-189` | Khai báo trong mục 2 chính sách ("thiết bị") + chỉ gửi khi có consent; tránh gọi là "không theo dõi". |

---

# PHẦN B — VẤN ĐỀ KỸ THUẬT

## B1. [P1] `PromiseQueue` deadlock nếu `promiseCreator` ném lỗi đồng bộ

**Vị trí:** `src/application/queue.js:16-31`

```js
this.running++;
const { promiseCreator, resolve, reject } = this.queue.shift();
promiseCreator()            // ← nếu throw đồng bộ → .then/.catch không chạy
  .then(resolve).catch(reject)
  .finally(() => { this.running--; this.next(); });
```

- `promiseCreator()` throw **đồng bộ** → `running` không bao giờ giảm → **hàng đợi AI (2 luồng text, 1 luồng vision) treo vĩnh viễn cho tới khi reload extension**.

**Khuyến nghị:**

```js
Promise.resolve()
  .then(() => promiseCreator())
  .then(resolve, reject)
  .finally(() => { this.running--; this.next(); });
```

---

## B2. [P2] Vòng lặp `setInterval` không bao giờ bị hủy + quét DOM toàn trang

**Vị trí:**

| Dòng | Vấn đề |
|---|---|
| `content/index.js:295-300` | `setInterval` 400ms so URL — vĩnh viễn. |
| `content/index.js:4438`, `:4510` | `setInterval(scan…, 4000/5000)` — quét bảng đơn **mãi mãi**, kể cả khi tab ẩn (có `document.hidden` check nên chấp nhận được nhưng vẫn chạy). |
| `content/index.js:1754-1764` | `MutationObserver` gọi `querySelectorAll('*')` trên **mọi mutation** → O(n) mỗi thay đổi DOM, quét `textContent` từng phần tử → jank thấy rõ trên trang đơn lớn. |
| `content/index.js:1792-1797` | `document.body.innerText` mỗi 1s → **buộc layout/reflow** liên tục. |
| `content/index.js:4351-4363` | `setInterval` 600ms giới hạn 8 lần — **có clearInterval, OK**. |

**Khuyến nghị:** gộp 2 poll URL + 2 scan bảng thành **một** `setInterval` dùng `IntersectionObserver`/`requestIdleCallback`; với MutationObserver, dùng debounce + chỉ quét khi phần tử mục tiêu xuất hiện (`childList` thay vì quét cả cây); thêm `clearInterval` khi `document.hidden` kéo dài.

---

## B3. [P2] Monkey-patch `window.fetch` trong MAIN world không bao giờ được gỡ

**Vị trí:** `public/interceptor.js:197-242`

- `window.fetch` + `XMLHttpRequest.prototype.open/send` bị bọc **vĩnh viễn** (không có `restore`), khác với bản content-script có `fetchRestore` (`content/index.js:1788`).
- Trang có thể phát hiện (`__AF_INTERCEPTOR_LOADED__` tại `:3` đặt trên `window` — trang có thể set trước để **vô hiệu hóa** interceptor).

**Khuyến nghị:** flag đặt bằng `Symbol`/`WeakMap` không lộ ra `window`; giữ nguyên việc hook (cần cho MAIN world) nhưng ghi chú rủi ro; đừng khôi phục giữa chừng (gây lỗi nếu trang cũng đã bọc).

---

## B4. [P2] `fetchWithRetry` là code chết — và nếu bật sẽ gây POST trùng

**Vị trí:** `src/application/api.js:2-19` (không có nơi nào gọi — đã kiểm tra `src/`, `frontend/`, `public/`)

- Retry **bất kỳ status nào sau lần đầu fail** kể cả `POST /order` → đúng lỗi A3 nếu được dùng cho tạo đơn.

**Khuyến nghị:** xóa (Ponytail: code không dùng = không tồn tại); nếu giữ, chỉ retry khi `idempotency-key` được gửi kèm.

---

## B5. [P2] Code chết / cảnh báo sai trong service worker

- `service-worker.js:1475` — `const endpoints = []` rồi `for (const ep of endpoints)` → không bao giờ chạy, luôn log "Không tìm thấy mã vận đơn" (`:1528`) → ghi log rác mỗi lần push đơn J&T thiếu mã.
- `service-worker.js:1111-1143` — nhánh `chrome.cookies` luôn thất bại (thiếu quyền, xem A10).
- `service-worker.js:573-591` — broadcast relay tới **mọi tab** (`tabs.query({})`); hiện message không chứa PII nên ổn, nhưng nên lọc theo `chrome-extension://` + domain hãng.

---

## B6. [P2] XSS còn sót ở UI vanilla (React đã an toàn)

| Vị trí | Vấn đề |
|---|---|
| `frontend/panel/panel.js:4004` | `${duplicateFound.submittedDate}` chèn thẳng vào `innerHTML` (các trường khác đã `escapeHTML` ở `:3989-3993`). `submittedDate` có thể đến từ cloud → stored XSS trong panel. |
| `frontend/options/options-config.js:591-595` | `statusEl.innerHTML = \`<span>${msg}</span>\`` — `msg` có thể chứa chuỗi lỗi từ server. |
| `src/ui/options/pages/Printing/PrintCenter.jsx:1040` | `printTab.document.write(html)` — HTML do label-renderer sinh ra; đã có test `label-renderer.test.mjs` và invariant CSP (không inline script) — **giữ nguyên quy tắc**, chỉ đảm bảo mọi dữ liệu đơn được escape khi ghép vào HTML. |

**Khuyến nghị:** dùng `escapeHTML()` đã có sẵn cho cả 2 chỗ trên; thêm case vào `tests/security/xss-escape.test.mjs`.

Điểm tốt: React UI **không** dùng `dangerouslySetInnerHTML` (đã quét toàn bộ `src/ui` → 0 kết quả).

---

## B7. [P3] Vòng lặp vô hạn — đã rà, **không phát hiện deadlock**

Quét toàn bộ `while (` trong `src/` (13 chỗ):

- `order-parser/parser.js:149` (`phoneRegex.exec`) — regex đòi ≥9 chữ số → không thể match rỗng → `lastIndex` luôn tăng → **an toàn**.
- `bulk-parser.service.js:164,173` — cùng pattern, group bắt ≥1 ký tự → **an toàn**.
- `sanitizer.js:180` — giới hạn `passes < 4` → **an toàn**.
- `label-renderer.js:164-171` — `dir = ±1`, `y += dir` → hội tụ → **an toàn**.
- `dom.js:54` — `currentParent = currentParent.parentElement` → hội tụ → **an toàn**.
- `learning.js:172`, `version-checker.js:10`, `customer-import.service.js:94` — đều có biến đếm/điều kiện rõ → **an toàn**.

**Không có vòng lặp vô hạn trong code parse.** Rủi ro "vòng lặp" duy nhất là vòng **remove host ↔ inject lại** mô tả ở A2.

---

## B8. [P3] Async — các điểm cần để mắt

| Vị trí | Nhận xét |
|---|---|
| `auth.session.js:66-131` | Refresh token có mutex (`_refreshPromise`), cooldown 429, timeout 1.5s — **làm tốt**. Lưu ý: timeout 1.5s hơi ngắn với mạng yếu → dễ đẩy vào cooldown 20s (`:120`). |
| `waitElement.js:11-26` | Observer + timer, `disconnect` ở cả 2 nhánh — **an toàn** (timer khai báo sau nhưng callback chạy microtask nên không TDZ). |
| `content/index.js:2668` + `:1768` | 2 wrapper `fetch` chồng lên nhau nếu cả 2 kích hoạt → restore có thể khôi phục sai bản gốc (restore theo tầng). Nên dùng **1 wrapper duy nhất** cho cả 2 mục đích. |
| `service-worker.js:1375,1430` | Watchdog 24s + `hasResponded` guard → chống "port closed" — **tốt**. |
| `logger.js:294-321` | `isHandlingError` flag reset trong `finally` — **đúng**. |
| `queue.js` | Xem B1. |

---

## B9. [P3] Hiệu năng / kỹ thuật nhỏ

- Content script tải **50+ file** theo `content_scripts.js` (`manifest.json:47-93`) — mỗi trang hãng parse lại toàn bộ; cân nhắc bundle (đã có pipeline Vite cho `extension/assets`) thay vì list file gốc.
- `logger.js` giữ 500 log local + 100 error log trong `chrome.storage.local` → mỗi `record()` đọc/ghi lại cả mảng (JSON lớn) — dùng ring buffer theo key riêng nếu thấy chậm.
- `AuditLogger.warn()` gọi `logSecurity` **mỗi lần** `console.warn` (`logger.js:270-273`) → 1 warning = 1 dòng audit đẩy lên Supabase → dễ bão hòa bảng `audit_logs` (và dễ dắt PII, xem A9).

---

# PHẦN C — NHỮNG GÌ LÀM ĐÚNG (giữ nguyên)

1. **Không có `service_role` / Groq key / Gemini key trong bundle** — đã quét `extension/` (106 file JS): chỉ còn Supabase **anon key** (đúng thiết kế, được bảo vệ bởi RLS). Có test chặn hồi quy: `tests/security/g016-security-review.test.mjs`.
2. **AI đi qua Gateway server-side** — extension không biết key Groq (`service-worker.js:278-281`, `options-config.js:608`), có auth → shop → feature flag → rate limit → quota → model fallback (`ai-gateway/index.ts:141-434`).
3. **Không có `eval` / `new Function` / inline `<script>`** trong extension (đã quét `extension/*.html` và 106 bundle) — khớp invariant Print Tab CSP.
4. **Webhook thanh toán làm đúng**: HMAC-SHA256 + `timingSafeEqual` + timestamp ±5m + nonce chống replay + idempotency (`payment-webhook/index.ts:26-86`), có test `webhook-hmac.test.mjs`.
5. **Không có `externally_connectable`** → web page không gửi message trực tiếp vào extension.
6. **XSS test suite pass** (`tests/security/xss-escape.test.mjs`) và React không dùng `dangerouslySetInnerHTML`.
7. **Bất biến định danh đơn hàng** được duy trì cả ở tầng client lẫn server: `service-worker.js:1508-1510` và `content/index.js:4417-4418` (chỉ `order_code` được phép gán vận đơn, SĐT/tên không phải định danh) — khớp `AGENTS.md`.
8. **Không tự tạo cookie/token hãng** (invariant `MOCK_TOKEN` được tôn trọng, `service-worker.js:1104-1106`).
9. **Chính sách quyền riêng tư** trích dẫn đúng luật và có SLA xử lý yêu cầu.

---

# PHẦN D — KẾ HOẠCH SỬA

### Sửa ngay (trước khi phát hành rộng)
1. **A1 + A4**: ngừng gửi `payloadDetails` qua `postMessage`; thêm nonce/`event.source` cho mọi listener.
2. **A2**: `attachShadow({mode:'closed'})` + giới hạn re-inject.
3. **A3**: xóa `return origFetch(...)` trong `catch` ở 2 chỗ.
4. **A9**: bỏ PII khỏi console + redact `metadata` trước khi đẩy `audit_logs`.
5. **A14.1**: điền địa chỉ trụ sở trong `privacy.html`.

### Sprint kế tiếp
6. **A5** sender guard cho SW; **A6** tách token sang `storage.session`; **A7** quét dọn key cũ.
7. **B1** sửa `PromiseQueue`; **B6** escape 2 chỗ `innerHTML`.
8. **A10** rà permissions (`cookies` code chết, `*://` → `https://`, thu hẹp `*.supabase.co`).
9. **A11** self-host font; **A12** validate `downloadUrl`.

### Kế hoạch
10. **A14** consent lần đầu + link chính sách ở màn hình đầu + cơ chế xử lý yêu cầu chủ thể dữ liệu.
11. **B2** gộp/bỏ các `setInterval` + tối ưu MutationObserver.
12. Render panel trong iframe `chrome-extension://` (chốt chặn triệt để cho A1/A2).

### Kiểm chứng sau mỗi thay đổi
- `node --test tests/security/*.mjs` (13/13 phải pass)
- `node --test tests/unit/content-script-syntax.test.mjs`
- `npm run build` (bắt buộc để `extension/` cập nhật — invariant extension folder)
- Thủ công: reload extension, mở trang tạo đơn VNPost/J&T, dán đơn → kiểm tra không tạo trùng, panel vẫn fill.
