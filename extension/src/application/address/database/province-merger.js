/**
 * BẢN ĐỒ GỘP TỈNH THÀNH VIỆT NAM (QUY HOẠCH 2 CẤP MỚI 2025)
 * Dùng chung cho Rules, Content Script, Parser và Background Services.
 */
(() => {
  'use strict';

  function normalizeProvinceKey(str) {
    if (!str) return '';
    return String(str)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/đ/g, 'd')
      .replace(/^(tinh|thanh pho|tp\.?|t\.?)\s+/i, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // 29 tỉnh thành sáp nhập về 34 đơn vị hành chính cấp tỉnh mới (chuẩn 2025)
  const PROVINCE_MERGER_MAP = {
    'binh duong': 'Thành phố Hồ Chí Minh',
    'ba ria - vung tau': 'Thành phố Hồ Chí Minh',
    'ba ria vung tau': 'Thành phố Hồ Chí Minh',
    'vung tau': 'Thành phố Hồ Chí Minh',
    'kien giang': 'Tỉnh An Giang',
    'bac giang': 'Tỉnh Bắc Ninh',
    'bac lieu': 'Tỉnh Cà Mau',
    'thai binh': 'Tỉnh Hưng Yên',
    'ninh thuan': 'Tỉnh Khánh Hòa',
    'yen bai': 'Tỉnh Lào Cai',
    'dak nong': 'Tỉnh Lâm Đồng',
    'dac nong': 'Tỉnh Lâm Đồng',
    'binh thuan': 'Tỉnh Lâm Đồng',
    'ha nam': 'Tỉnh Ninh Bình',
    'nam dinh': 'Tỉnh Ninh Bình',
    'vinh phuc': 'Tỉnh Phú Thọ',
    'hoa binh': 'Tỉnh Phú Thọ',
    'kon tum': 'Tỉnh Quảng Ngãi',
    'quang binh': 'Tỉnh Quảng Trị',
    'soc trang': 'Thành phố Cần Thơ',
    'hau giang': 'Thành phố Cần Thơ',
    'hai duong': 'Thành phố Hải Phòng',
    'quang nam': 'Thành phố Đà Nẵng',
    'bac kan': 'Tỉnh Thái Nguyên',
    'ha giang': 'Tỉnh Tuyên Quang',
    'long an': 'Tỉnh Tây Ninh',
    'ben tre': 'Tỉnh Vĩnh Long',
    'tra vinh': 'Tỉnh Vĩnh Long',
    'phu yen': 'Tỉnh Đắk Lắk',
    'binh phuoc': 'Tỉnh Đồng Nai',
    'tien giang': 'Tỉnh Đồng Tháp'
  };

  /**
   * Tra cứu tỉnh sáp nhập theo tên tỉnh (có dấu, không dấu, có tiền tố Tỉnh/TP)
   * @param {string} provinceName 
   * @returns {string} Tên tỉnh mới theo chuẩn 2025, hoặc trả về tỉnh gốc nếu không thuộc diện sáp nhập
   */
  function getMergedProvince(provinceName) {
    if (!provinceName) return '';
    const key = normalizeProvinceKey(provinceName);
    return PROVINCE_MERGER_MAP[key] || provinceName;
  }

  const ProvinceMerger = {
    PROVINCE_MERGER_MAP,
    getMergedProvince,
    normalizeProvinceKey
  };

  if (typeof globalThis !== 'undefined') {
    globalThis.PROVINCE_MERGER_MAP = PROVINCE_MERGER_MAP;
    globalThis.getMergedProvince = getMergedProvince;
    globalThis.ProvinceMerger = ProvinceMerger;
  }
  if (typeof window !== 'undefined') {
    window.PROVINCE_MERGER_MAP = PROVINCE_MERGER_MAP;
    window.getMergedProvince = getMergedProvince;
    window.ProvinceMerger = ProvinceMerger;
  }
})();
