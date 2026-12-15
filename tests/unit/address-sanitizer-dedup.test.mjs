import assert from 'node:assert/strict';
import '../../src/application/address/sanitizer.js';
const AddressSanitizer = globalThis.AddressSanitizer;

console.log('--- Testing AddressSanitizer Deduplication & Normalization ---');

// Test 1: Deduplicate multi-tier repeated administrative segments
{
  const rawAddress = 'Thôn 2, Xã Ea Kao, Thành phố Buôn Ma Thuột, Đắk Lắk, Ea Kao, Buôn Ma Thuột, Đắk Lắk';
  const cleaned = AddressSanitizer.deduplicate(rawAddress);
  console.log('Test 1 Raw:    ', rawAddress);
  console.log('Test 1 Cleaned:', cleaned);
  assert.equal(cleaned, 'Thôn 2, Xã Ea Kao, Thành phố Buôn Ma Thuột, Đắk Lắk');
}

// Test 2: Consecutive duplicate ward / district
{
  const rawAddress = 'Số 10 Nguyễn Huệ, Phường Bến Nghé, Phường Bến Nghé, Quận 1, Hồ Chí Minh';
  const cleaned = AddressSanitizer.deduplicate(rawAddress);
  console.log('Test 2 Cleaned:', cleaned);
  assert.equal(cleaned, 'Số 10 Nguyễn Huệ, Phường Bến Nghé, Quận 1, Hồ Chí Minh');
}

// Test 3: Multiple nested repeats from historical machine learning feedback loops
{
  const rawAddress = '123 Đường 3/2, Phường 12, Quận 10, Hồ Chí Minh, Phường 12, Quận 10, Hồ Chí Minh';
  const cleaned = AddressSanitizer.deduplicate(rawAddress);
  console.log('Test 3 Cleaned:', cleaned);
  assert.equal(cleaned, '123 Đường 3/2, Phường 12, Quận 10, Hồ Chí Minh');
}

// Test 4: cleanObject strips redundant administrative units from street field
{
  const addrObj = {
    street: 'Số 45 Trần Phú, Phường 7, Thành phố Tuy Hòa',
    ward: 'Phường 7',
    district: 'Thành phố Tuy Hòa',
    province: 'Phú Yên'
  };
  const cleanedObj = AddressSanitizer.cleanObject(addrObj);
  console.log('Test 4 Cleaned Object street:      ', cleanedObj.street);
  console.log('Test 4 Cleaned Object full_address:', cleanedObj.full_address);
  assert.equal(cleanedObj.street, 'Số 45 Trần Phú');
  assert.equal(cleanedObj.full_address, 'Số 45 Trần Phú, Phường 7, Thành phố Tuy Hòa, Phú Yên');
}

// Test 5: Empty and falsy values handling
{
  assert.equal(AddressSanitizer.deduplicate(''), '');
  assert.equal(AddressSanitizer.deduplicate(null), '');
  assert.equal(AddressSanitizer.deduplicate(undefined), '');
  assert.equal(AddressSanitizer.cleanObject(null), null);
  const emptyObj = AddressSanitizer.cleanObject({});
  assert.equal(emptyObj.street, '');
  assert.equal(emptyObj.full_address, '');
}

// Test 6: Address where street name contains ward name (e.g. Định Công Thượng vs Phường Định Công)
{
  const rawAddress = 'Số 2b ngõ 18 ngách 61 định công thượng, Phường Định Công, Thành phố Hà Nội';
  const cleaned = AddressSanitizer.deduplicate(rawAddress);
  console.log('Test 6 Cleaned:', cleaned);
  assert.equal(cleaned, 'Số 2b ngõ 18 ngách 61 định công thượng, Phường Định Công, Thành phố Hà Nội');

  const addrObj = {
    street: 'Số 2b Ngõ 18 Ngách 61 Định Công Thượng',
    ward: 'Phường Định Công',
    district: '',
    province: 'Thành phố Hà Nội'
  };
  const cleanedObj = AddressSanitizer.cleanObject(addrObj);
  assert.equal(cleanedObj.ward, 'Phường Định Công');
  assert.equal(cleanedObj.fullAddress, 'Số 2b Ngõ 18 Ngách 61 Định Công Thượng, Phường Định Công, Thành phố Hà Nội');
}

// Test 7: City with same core name as Province (e.g. Thành phố Bắc Ninh, Tỉnh Bắc Ninh)
{
  const rawAddress = 'Số 10 Lý Thái Tổ, Phường Suối Hoa, Thành phố Bắc Ninh, Tỉnh Bắc Ninh';
  const cleaned = AddressSanitizer.deduplicate(rawAddress);
  console.log('Test 7 Cleaned:', cleaned);
  assert.equal(cleaned, 'Số 10 Lý Thái Tổ, Phường Suối Hoa, Thành phố Bắc Ninh, Tỉnh Bắc Ninh');
}

// Test 8: Ward with same core name as District (e.g. Phường Phú Mỹ, Thị xã Phú Mỹ)
{
  const rawAddress = 'Phường Phú Mỹ, Thị xã Phú Mỹ, Tỉnh Bà Rịa - Vũng Tàu';
  const cleaned = AddressSanitizer.deduplicate(rawAddress);
  console.log('Test 8 Cleaned:', cleaned);
  assert.equal(cleaned, 'Phường Phú Mỹ, Thị xã Phú Mỹ, Tỉnh Bà Rịa - Vũng Tàu');
}

// Test 9: Town with same core name as District (e.g. Thị trấn Thường Tín, Huyện Thường Tín)
{
  const rawAddress = 'Thị trấn Thường Tín, Huyện Thường Tín, Thành phố Hà Nội';
  const cleaned = AddressSanitizer.deduplicate(rawAddress);
  console.log('Test 9 Cleaned:', cleaned);
  assert.equal(cleaned, 'Thị trấn Thường Tín, Huyện Thường Tín, Thành phố Hà Nội');
}

console.log('✅ All AddressSanitizer tests passed successfully!');
