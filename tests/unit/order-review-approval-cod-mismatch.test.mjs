import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// ─── 1. TEST XÉT DUYỆT ĐỐI SOÁT COD: BẢO VỆ CHỐNG BÁO KHỚP GIẢ KHI FORM CHƯA CÓ COD ───
const panelJs = fs.readFileSync(path.join(process.cwd(), 'frontend/panel/panel.js'), 'utf8');
const contentJs = fs.readFileSync(path.join(process.cwd(), 'src/runtime/content/index.js'), 'utf8');

// Invariant: Không được gán đè scrapedData.codAmount bằng panelData.codAmount trước khi mở modal
assert.doesNotMatch(
  contentJs,
  /scrapedData\.codAmount\s*=\s*Number\(panelData\.codAmount/,
  'content/index.js must NEVER overwrite scrapedData.codAmount with panelData.codAmount before audit modal'
);

// Invariant: Không được gán đè currentOrderData.codAmount bằng initPanelCod trong showOrderApprovalModal
assert.doesNotMatch(
  panelJs,
  /currentOrderData\.codAmount\s*=\s*initPanelCod/,
  'panel.js must NEVER overwrite currentOrderData.codAmount with panelData.codAmount in showOrderApprovalModal'
);

// Trích xuất hàm getAuditResult logic từ panelJs để test trực tiếp
function extractAuditLogic(src) {
  // Trích xuất phần thân hàm getAuditResult
  const fnMarker = 'function getAuditResult() {';
  const start = src.indexOf(fnMarker);
  assert.ok(start !== -1, 'Cannot find getAuditResult in panel.js');
  
  let depth = 0;
  let inBody = false;
  let end = -1;
  for (let i = start; i < src.length; i++) {
    if (src[i] === '{') {
      depth++;
      inBody = true;
    } else if (src[i] === '}') {
      depth--;
      if (inBody && depth === 0) {
        end = i + 1;
        break;
      }
    }
  }
  assert.ok(end !== -1, 'Cannot parse getAuditResult body');
  const fnCode = src.slice(start, end);
  
  return (currentOrderData, activePanelData, userConfirmedZero = false) => {
    const fn = new Function(
      'currentOrderData',
      'activePanelData',
      'userConfirmedZero',
      `
      const OrderValidator = {
        readVietnameseCurrency(val) { return val.toLocaleString('vi-VN') + ' đ'; },
        auditCOD(data, raw, opts) {
          const amt = Number(data.codAmount || 0);
          return { status: amt > 0 ? 'VALID_MATCH' : 'NO_COD_WARNING', canProceed: amt > 0 };
        }
      };
      const rawText = '';
      ${fnCode}
      return getAuditResult();
      `
    );
    return fn(currentOrderData, activePanelData, userConfirmedZero);
  };
}

const runAudit = extractAuditLogic(panelJs);

// Case 1: Form bưu điện COD = 0, Panel COD = 350.000đ -> PHẢI báo CRITICAL_MISSING_COD, KHÔNG ĐƯỢC BÁO KHỚP!
const auditResultMissingCod = runAudit(
  { codAmount: 0 },
  { codAmount: 350000, name: 'Nguyễn Văn A', phone: '0901234567' },
  false
);
assert.equal(auditResultMissingCod.status, 'CRITICAL_MISSING_COD', 'Phải trả về status CRITICAL_MISSING_COD');
assert.equal(auditResultMissingCod.canProceed, false, 'Không được phép tạo đơn khi form bưu điện thiếu COD');
assert.match(auditResultMissingCod.badge, /FORM CHƯA CÓ COD/, 'Badge phải cảnh báo FORM CHƯA CÓ COD');
assert.equal(auditResultMissingCod.suggestedCod, 350000, 'Gợi ý nạp đúng số tiền COD từ panel');

// Case 2: Form bưu điện COD = 350.000đ, Panel COD = 350.000đ -> Khớp hoàn toàn
const auditResultMatch = runAudit(
  { codAmount: 350000 },
  { codAmount: 350000, name: 'Nguyễn Văn A', phone: '0901234567' },
  false
);
assert.equal(auditResultMatch.status, 'MATCH', 'Trùng khớp phải trả về MATCH');
assert.equal(auditResultMatch.canProceed, true, 'Trùng khớp phải cho phép tạo đơn');
assert.match(auditResultMatch.badge, /KHỚP HOÀN TOÀN/, 'Badge phải báo KHỚP HOÀN TOÀN');

// Case 3: Form bưu điện COD = 300.000đ, Panel COD = 350.000đ -> Lệch tiền
const auditResultMismatch = runAudit(
  { codAmount: 300000 },
  { codAmount: 350000, name: 'Nguyễn Văn A', phone: '0901234567' },
  false
);
assert.equal(auditResultMismatch.status, 'MISMATCH', 'Lệch tiền phải trả về MISMATCH');
assert.equal(auditResultMismatch.canProceed, false, 'Lệch tiền phải chặn tạo đơn');
assert.match(auditResultMismatch.badge, /LỆCH TIỀN/, 'Badge phải báo LỆCH TIỀN');

// Case 4: Cả 2 đều COD = 0đ và có cờ codExplicitZero -> Cho phép duyệt
const auditResultExplicitZero = runAudit(
  { codAmount: 0, codExplicitZero: true },
  { codAmount: 0, codExplicitZero: true, name: 'Nguyễn Văn A' },
  true
);
assert.equal(auditResultExplicitZero.status, 'MATCH', 'Cả 2 đều 0đ rõ ràng phải cho phép');
assert.equal(auditResultExplicitZero.canProceed, true);

// ─── 2. TEST ĐỊA CHỈ: FORMAT 2 CẤP & 3 CẤP CHO ĐƠN THỰC TẾ BÌNH DƯƠNG ───
function extractFunction(src, name) {
  const marker = `function ${name}(`;
  const start = src.indexOf(marker);
  if (start === -1) throw new Error(`Cannot find ${name}`);
  let depth = 0;
  let inBody = false;
  for (let i = start; i < src.length; i++) {
    if (src[i] === '{') {
      depth++;
      inBody = true;
    } else if (src[i] === '}') {
      depth--;
      if (inBody && depth === 0) {
        const fnCode = src.slice(start, i + 1);
        return new Function(`return (${fnCode});`)();
      }
    }
  }
  throw new Error(`Cannot parse ${name}`);
}

const detectAddressLevels = extractFunction(contentJs, 'detectAddressLevels');
const formatTwoLevelAddress = extractFunction(contentJs, 'formatTwoLevelAddress');
const formatCleanAddress = extractFunction(contentJs, 'formatCleanAddress');

// Đơn thực tế người dùng: 254/kdc Tổ 1 Khu Phố Bình Phú Bình Chuẩn Thuận An Bình Dương
const userRawOrder = '254/kdc Tổ 1 Khu Phố Bình Phú Bình Chuẩn Thuận An Bình Dương';
const userAddrResult = {
  street: '254 Kdc Tổ 1 Khu Phố Bình Phú',
  ward: 'Bình Chuẩn',
  district: 'Thành Phố Thuận An',
  province: 'Tỉnh Bình Dương',
  confidence: 100
};

// Test 1: Khách có ghi "Thuận An" -> nhận diện là cấp 3
const detectedLevel = detectAddressLevels(userRawOrder, userAddrResult);
assert.equal(detectedLevel, 3, 'Khách có ghi Thuận An (quận/thành phố trực thuộc tỉnh) phải nhận diện là 3 Cấp');

// Test 2: formatTwoLevelAddress phải lược bỏ Thuận An, thêm tiền tố Phường cho Bình Chuẩn, và gộp tỉnh chuẩn Bình Dương -> Thành phố Hồ Chí Minh
const twoLevelRes = formatTwoLevelAddress(userAddrResult, userRawOrder);
assert.equal(twoLevelRes, '254 Kdc Tổ 1 Khu Phố Bình Phú, Phường Bình Chuẩn, Thành phố Hồ Chí Minh');
assert.doesNotMatch(twoLevelRes, /Thuận An/i, 'Địa chỉ 2 cấp tinh giản không được chứa Thuận An');
assert.doesNotMatch(twoLevelRes, /Bình Dương/i, 'Địa chỉ 2 cấp quy đổi gộp tỉnh chuẩn không giữ lại Bình Dương');
assert.match(twoLevelRes, /Thành phố Hồ Chí Minh/i, 'Bình Dương gộp tỉnh chuẩn phải thuộc Thành phố Hồ Chí Minh');
assert.match(twoLevelRes, /Phường Bình Chuẩn/i, 'Phải có tiền tố Phường cho Bình Chuẩn');

// Test 3: formatTwoLevelAddress khi street rỗng (trích xuất an toàn từ rawAddress không có dấu phẩy)
const addrResultNoStreet = {
  street: '',
  ward: 'Bình Chuẩn',
  district: 'Thành Phố Thuận An',
  province: 'Tỉnh Bình Dương'
};
const twoLevelNoStreet = formatTwoLevelAddress(addrResultNoStreet, userRawOrder);
assert.doesNotMatch(twoLevelNoStreet, /Thuận An.*Thuận An/i, 'Không được lặp lại toàn bộ chuỗi thô khi street rỗng');
assert.doesNotMatch(twoLevelNoStreet, /,.*Thuận An/i, 'Không được chứa Thuận An ở phần 2 cấp');
assert.doesNotMatch(twoLevelNoStreet, /Bình Dương/i, 'Phải gộp tỉnh sang Thành phố Hồ Chí Minh');
assert.match(twoLevelNoStreet, /Thành phố Hồ Chí Minh/i, 'Phải gộp tỉnh sang Thành phố Hồ Chí Minh');
assert.match(twoLevelNoStreet, /Phường Bình Chuẩn/i, 'Phải có tiền tố Phường Bình Chuẩn');

// Test 4: formatCleanAddress phải chuẩn hóa 3 cấp đầy đủ
const cleanRes = formatCleanAddress(userAddrResult, userRawOrder);
assert.match(cleanRes, /Bình Chuẩn/i);
assert.match(cleanRes, /Thuận An/i);
assert.match(cleanRes, /Bình Dương/i);

console.log('✅ ALL COD MISMATCH AUDIT & 2-LEVEL ADDRESS TESTS PASSED!');
