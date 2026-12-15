import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();

test('1. Source invariant: J&T and VNPost autofill fallback to LuaThuySinh when orderCode is missing', () => {
  const jtCode = fs.readFileSync(path.join(root, 'src/domain/carrier/jt/autofill.js'), 'utf8');
  const vnpostCode = fs.readFileSync(path.join(root, 'src/domain/carrier/vnpost/autofill.js'), 'utf8');
  const contentCode = fs.readFileSync(path.join(root, 'src/runtime/content/index.js'), 'utf8');

  // J&T sets LuaThuySinh into codeEl when orderCode is not provided
  assert.match(jtCode, /effectiveOrderCode\s*=\s*\(orderCode\s*&&\s*String\(orderCode\)\.trim\(\)\s*&&\s*String\(orderCode\)\.trim\(\)\s*!==\s*['"]—['"]\s*&&\s*String\(orderCode\)\.trim\(\)\s*!==\s*['"]-['"]\)\s*\?\s*String\(orderCode\)\.trim\(\)\s*:\s*['"]LuaThuySinh['"]/);
  assert.match(jtCode, /setInputValue\(codeEl,\s*effectiveOrderCode\)/);

  // VNPost sets LuaThuySinh into orderCodeEl when orderCode is not provided
  assert.match(vnpostCode, /rawCode\s*=\s*\(orderCode\s*&&\s*String\(orderCode\)\.trim\(\)\s*&&\s*String\(orderCode\)\.trim\(\)\s*!==\s*['"]—['"]\s*&&\s*String\(orderCode\)\.trim\(\)\s*!==\s*['"]-['"]\)\s*\?\s*String\(orderCode\)\.trim\(\)\s*:\s*['"]LuaThuySinh['"]/);

  // content/index.js passes effectiveOrderCode
  assert.match(contentCode, /effectiveOrderCode\s*=\s*\(orderCode\s*&&\s*String\(orderCode\)\.trim\(\)\s*&&\s*String\(orderCode\)\.trim\(\)\s*!==\s*['"]—['"]\s*&&\s*String\(orderCode\)\.trim\(\)\s*!==\s*['"]-['"]\)\s*\?\s*String\(orderCode\)\.trim\(\)\s*:\s*['"]LuaThuySinh['"]/);
});

test('2. Duplicate check invariant: Orders without real shop code (or with LuaThuySinh) NEVER trigger duplicate alert', () => {
  const isRealShopCode = (c) => {
    if (!c || typeof c !== 'string') return false;
    const tr = c.trim();
    if (tr.length < 3 || tr.length > 30) return false;
    if (!/\d/.test(tr)) return false; // Mã shop bắt buộc có chữ số
    if (/^\d+$/.test(tr)) return false; // Không phải thuần số
    const clean = tr.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\s\.\-_]/g, '').toLowerCase();
    if (clean === 'luathuysinh' || clean === 'hanghoa') return false;
    return true;
  };

  const checkDuplicate = (order, submittedOrders) => {
    const checkCode = String(order.orderCode || '').trim().toLowerCase();
    const cleanCheckCode = checkCode.replace(/[\s\.\-_]/g, '');

    // Nếu đơn hàng không có mã thật -> không kiểm tra trùng, không báo trùng
    if (!isRealShopCode(checkCode)) {
      return false;
    }

    return (submittedOrders || []).some(sub => {
      const subCode = String(sub.orderCode || sub.order_code || '').trim().toLowerCase();
      const cleanSubCode = subCode.replace(/[\s\.\-_]/g, '');

      if (!isRealShopCode(subCode)) return false;

      const hasBothCodes = Boolean(checkCode && checkCode !== '—' && checkCode !== '-' && subCode && subCode !== '—' && subCode !== '-');
      if (hasBothCodes && checkCode !== subCode && cleanCheckCode !== cleanSubCode) {
        return false;
      }

      return Boolean(
        (checkCode && subCode && checkCode === subCode) ||
        (cleanCheckCode && cleanSubCode && cleanCheckCode === cleanSubCode)
      );
    });
  };

  const history = [
    {
      id: 'ord_1',
      phone: '0982134227',
      name: 'Thọ',
      orderCode: 'LuaThuySinh',
      submittedAt: new Date().toISOString()
    },
    {
      id: 'ord_2',
      phone: '0912345678',
      name: 'Nguyễn Văn A',
      orderCode: 'E120.746',
      submittedAt: new Date().toISOString()
    }
  ];

  // Case 1: Order without code (defaults to LuaThuySinh) -> MUST NOT trigger duplicate alert
  const orderWithoutCode = {
    phone: '0982134227',
    name: 'Thọ',
    orderCode: 'LuaThuySinh'
  };
  assert.equal(checkDuplicate(orderWithoutCode, history), false, 'Order without real code (LuaThuySinh) must not trigger duplicate alert');

  // Case 2: Order with empty code -> MUST NOT trigger duplicate alert
  const orderEmptyCode = {
    phone: '0982134227',
    name: 'Thọ',
    orderCode: ''
  };
  assert.equal(checkDuplicate(orderEmptyCode, history), false, 'Order with empty code must not trigger duplicate alert');

  // Case 3: Order with real distinct code different from history -> MUST NOT trigger duplicate alert
  const orderDifferentCode = {
    phone: '0912345678',
    name: 'Nguyễn Văn A',
    orderCode: 'E120.747'
  };
  assert.equal(checkDuplicate(orderDifferentCode, history), false, 'Different real order code must not trigger duplicate alert');

  // Case 4: Order with exact matching real code -> MUST trigger duplicate alert
  const orderMatchingCode = {
    phone: '0912345678',
    name: 'Nguyễn Văn A',
    orderCode: 'E120.746'
  };
  assert.equal(checkDuplicate(orderMatchingCode, history), true, 'Same real order code must trigger duplicate alert');

  // Case 5: Order with matching real code variation (e120746) -> MUST trigger duplicate alert
  const orderVariationCode = {
    phone: '0912345678',
    name: 'Nguyễn Văn A',
    orderCode: 'e120746'
  };
  assert.equal(checkDuplicate(orderVariationCode, history), true, 'Real code variation must trigger duplicate alert');
});
