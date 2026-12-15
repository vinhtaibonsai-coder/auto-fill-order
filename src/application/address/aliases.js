(() => {
  const COMMON_PROVINCE_ABBRS = {
    'hn': 'Thành phố Hà Nội',
    'hà lội': 'Thành phố Hà Nội',
    'ha noi': 'Thành phố Hà Nội',
    'hcm': 'Thành phố Hồ Chí Minh',
    'tphcm': 'Thành phố Hồ Chí Minh',
    'sg': 'Thành phố Hồ Chí Minh',
    'sài gòn': 'Thành phố Hồ Chí Minh',
    'saigon': 'Thành phố Hồ Chí Minh',
    'hochiminh': 'Thành phố Hồ Chí Minh',
    'đn': 'Thành phố Đà Nẵng',
    'danang': 'Thành phố Đà Nẵng',
    'hp': 'Thành phố Hải Phòng',
    'haiphong': 'Thành phố Hải Phòng',
    'ct': 'Thành phố Cần Thơ',
    'cantho': 'Thành phố Cần Thơ',
    'bd': 'Tỉnh Bình Dương',
    'binhduong': 'Tỉnh Bình Dương',
    'dn': 'Tỉnh Đồng Nai',
    'dongnai': 'Tỉnh Đồng Nai',
    'vt': 'Tỉnh Bà Rịa - Vũng Tàu',
    'brvt': 'Tỉnh Bà Rịa - Vũng Tàu',
    'vung tau': 'Tỉnh Bà Rịa - Vũng Tàu',
    'la': 'Tỉnh Long An',
    'tg': 'Tỉnh Tiền Giang',
    'ag': 'Tỉnh An Giang',
    'kg': 'Tỉnh Kiên Giang',
    'đt': 'Tỉnh Đồng Tháp',
    'bến tre': 'Tỉnh Bến Tre',
    'vl': 'Tỉnh Vĩnh Long',
    'tv': 'Tỉnh Trà Vinh',
    'st': 'Tỉnh Sóc Trăng',
    'hg': 'Tỉnh Hậu Giang',
    'bl': 'Tỉnh Bạc Liêu',
    'cm': 'Tỉnh Cà Mau',
    'tn': 'Tỉnh Tây Ninh',
    'bp': 'Tỉnh Bình Phước',
    'ld': 'Tỉnh Lâm Đồng',
    'dl': 'Tỉnh Lâm Đồng',
    'đà lạt': 'Tỉnh Lâm Đồng',
    'da lat': 'Tỉnh Lâm Đồng',
    'dlk': 'Tỉnh Đắk Lắk',
    'bmt': 'Tỉnh Đắk Lắk',
    'buôn ma thuột': 'Tỉnh Đắk Lắk',
    'đắk lắk': 'Tỉnh Đắk Lắk',
    'đắc lắc': 'Tỉnh Đắk Lắk',
    'gl': 'Tỉnh Gia Lai',
    'pleiku': 'Tỉnh Gia Lai',
    'kt': 'Tỉnh Kon Tum',
    'qnam': 'Tỉnh Quảng Nam',
    'hội an': 'Tỉnh Quảng Nam',
    'qng': 'Tỉnh Quảng Ngãi',
    'bđ': 'Tỉnh Bình Định',
    'quy nhơn': 'Tỉnh Bình Định',
    'py': 'Tỉnh Phú Yên',
    'tuy hòa': 'Tỉnh Phú Yên',
    'kh': 'Tỉnh Khánh Hòa',
    'nha trang': 'Tỉnh Khánh Hòa',
    'nt': 'Tỉnh Ninh Thuận',
    'phan rang': 'Tỉnh Ninh Thuận',
    'phan thiết': 'Tỉnh Bình Thuận',
    'qb': 'Tỉnh Quảng Bình',
    'qt': 'Tỉnh Quảng Trị',
    'tth': 'Tỉnh Thừa Thiên Huế',
    'huế': 'Tỉnh Thừa Thiên Huế',
    'na': 'Tỉnh Nghệ An',
    'vinh': 'Tỉnh Nghệ An',
    'ht': 'Tỉnh Hà Tĩnh',
    'th': 'Tỉnh Thanh Hóa',
    'nb': 'Tỉnh Ninh Bình',
    'hnm': 'Tỉnh Hà Nam',
    'nd': 'Tỉnh Nam Định',
    'tb': 'Tỉnh Thái Bình',
    'hd': 'Tỉnh Hải Dương',
    'hy': 'Tỉnh Hưng Yên',
    'bn': 'Tỉnh Bắc Ninh',
    'bg': 'Tỉnh Bắc Giang',
    'vp': 'Tỉnh Vĩnh Phúc',
    'pt': 'Tỉnh Phú Thọ',
    'qn': 'Tỉnh Quảng Ninh',
    'hạ long': 'Tỉnh Quảng Ninh',
    'ls': 'Tỉnh Lạng Sơn',
    'cb': 'Tỉnh Cao Bằng',
    'bk': 'Tỉnh Bắc Kạn',
    'tq': 'Tỉnh Tuyên Quang',
    'yb': 'Tỉnh Yên Bái',
    'lc': 'Tỉnh Lào Cai',
    'hb': 'Tỉnh Hòa Bình',
    'sl': 'Tỉnh Sơn La',
    'đb': 'Tỉnh Điện Biên'
  };

  const COMMON_DISTRICT_ABBRS = {
    'q1': 'Quận 1', 'q 1': 'Quận 1', 'q.1': 'Quận 1',
    'q2': 'Quận 2', 'q 2': 'Quận 2', 'q.2': 'Quận 2',
    'q3': 'Quận 3', 'q 3': 'Quận 3', 'q.3': 'Quận 3',
    'q4': 'Quận 4', 'q 4': 'Quận 4', 'q.4': 'Quận 4',
    'q5': 'Quận 5', 'q 5': 'Quận 5', 'q.5': 'Quận 5',
    'q6': 'Quận 6', 'q 6': 'Quận 6', 'q.6': 'Quận 6',
    'q7': 'Quận 7', 'q 7': 'Quận 7', 'q.7': 'Quận 7',
    'q8': 'Quận 8', 'q 8': 'Quận 8', 'q.8': 'Quận 8',
    'q9': 'Quận 9', 'q 9': 'Quận 9', 'q.9': 'Quận 9',
    'q10': 'Quận 10', 'q 10': 'Quận 10', 'q.10': 'Quận 10',
    'q11': 'Quận 11', 'q 11': 'Quận 11', 'q.11': 'Quận 11',
    'q12': 'Quận 12', 'q 12': 'Quận 12', 'q.12': 'Quận 12',
    'gv': 'Quận Gò Vấp', 'gò vấp': 'Quận Gò Vấp',
    'pn': 'Quận Phú Nhuận', 'phú nhuận': 'Quận Phú Nhuận',
    'tb': 'Quận Tân Bình', 'tân bình': 'Quận Tân Bình',
    'tp': 'Quận Tân Phú', 'tân phú': 'Quận Tân Phú', 'tphu': 'Quận Tân Phú', 't phu': 'Quận Tân Phú',
    'bt': 'Quận Bình Thạnh', 'bình thạnh': 'Quận Bình Thạnh', 'bthanh': 'Quận Bình Thạnh', 'b thanh': 'Quận Bình Thạnh',
    'bình tân': 'Quận Bình Tân', 'btan': 'Quận Bình Tân', 'b tân': 'Quận Bình Tân', 'binh tan': 'Quận Bình Tân',
    'thủ đức': 'Thành phố Thủ Đức', 'tp thủ đức': 'Thành phố Thủ Đức', 'tduc': 'Thành phố Thủ Đức', 't duc': 'Thành phố Thủ Đức',
    'hóc môn': 'Huyện Hóc Môn', 'hocmon': 'Huyện Hóc Môn', 'hmon': 'Huyện Hóc Môn',
    'bình chánh': 'Huyện Bình Chánh', 'bchanh': 'Huyện Bình Chánh', 'b chanh': 'Huyện Bình Chánh',
    'củ chi': 'Huyện Củ Chi', 'cchi': 'Huyện Củ Chi',
    'nhà bè': 'Huyện Nhà Bè', 'nhabe': 'Huyện Nhà Bè', 'nbe': 'Huyện Nhà Bè',
    'cần giờ': 'Huyện Cần Giờ', 'cgio': 'Huyện Cần Giờ',
    'cg': 'Quận Cầu Giấy', 'cầu giấy': 'Quận Cầu Giấy',
    'đđ': 'Quận Đống Đa', 'đống đa': 'Quận Đống Đa',
    'hbt': 'Quận Hai Bà Trưng', 'hai bà trưng': 'Quận Hai Bà Trưng',
    'hk': 'Quận Hoàn Kiếm', 'hoàn kiếm': 'Quận Hoàn Kiếm',
    'tx': 'Quận Thanh Xuân', 'thanh xuân': 'Quận Thanh Xuân',
    'hđ': 'Quận Hà Đông', 'hà đông': 'Quận Hà Đông',
    'hoàng mai': 'Quận Hoàng Mai', 'long biên': 'Quận Long Biên',
    'tây hồ': 'Quận Tây Hồ', 'nam từ liêm': 'Quận Nam Từ Liêm', 'bắc từ liêm': 'Quận Bắc Từ Liêm'
  };

  const AddressAliases = {
    COMMON_PROVINCE_ABBRS,
    COMMON_DISTRICT_ABBRS,

    getStandardProvince(provName) {
      if (!provName) return "";
      const clean = provName.trim().toLowerCase();
      
      // 0. Tra cứu nhanh từ bảng viết tắt thông dụng
      if (COMMON_PROVINCE_ABBRS[clean]) {
        return COMMON_PROVINCE_ABBRS[clean];
      }

      if (typeof ADM_DB === 'undefined' || !ADM_DB.provinces) return provName;

      for (const prov of ADM_DB.provinces) {
        if (prov.name.toLowerCase() === clean) return prov.name;
        if (prov.aliases && prov.aliases.some(a => a.toLowerCase() === clean)) {
          return prov.name;
        }
        // Khớp tên tỉnh không có tiền tố (vd: "thành phố Nam Định" → "Tỉnh Nam Định")
        const strippedProv = prov.name.replace(/^(tỉnh|thành phố|tp\.?|t\.?)\s+/i, '').trim().toLowerCase();
        const strippedClean = clean.replace(/^(tỉnh|thành phố|tp\.?|t\.?)\s+/i, '').trim().toLowerCase();
        if (strippedProv === strippedClean) return prov.name;
        // Khớp alias khi input đã stripped prefix (vd: "quy nhơn" trong "thành phố quy nhơn")
        if (strippedClean && prov.aliases && prov.aliases.some(a => a.toLowerCase() === strippedClean)) {
          return prov.name;
        }
      }

      return provName;
    },

    getStandardDistrict(provName, distName) {
      if (!distName) return distName;
      const clean = distName.trim().toLowerCase();

      // 0. Tra cứu nhanh từ bảng viết tắt quận huyện thông dụng
      if (COMMON_DISTRICT_ABBRS[clean]) {
        return COMMON_DISTRICT_ABBRS[clean];
      }

      if (!provName || typeof ADM_DB === 'undefined') return distName;
      const stdProv = this.getStandardProvince(provName);
      const districts = ADM_DB.districts ? ADM_DB.districts[stdProv] : null;
      if (!districts) return distName;

      for (const dist of districts) {
        if (dist.name.toLowerCase() === clean) return dist.name;
        if (dist.aliases && dist.aliases.some(a => a.toLowerCase() === clean)) {
          return dist.name;
        }
        // Khớp tên quận/huyện không có tiền tố (vd: "Hồng Bàng" ↔ "Quận Hồng Bàng")
        if (/^(quận|huyện|thị xã|thành phố|tp\.?)\s+/i.test(dist.name)) {
          const stripped = dist.name.replace(/^(quận|huyện|thị xã|thành phố|tp\.?)\s+/i, '').trim().toLowerCase();
          if (stripped === clean) return dist.name;
        }
      }
      return distName;
    },

    getStandardWard(province, district, wardName) {
      if (!district || !wardName) return wardName;
      if (typeof ADM_DB === 'undefined' || !ADM_DB.wards) return wardName;
      const key = province ? (province + "|" + district) : district;
      const wards = ADM_DB.wards[key] || ADM_DB.wards[district] || [];
      if (wards.length === 0) return wardName;

      const cleanPart = wardName.replace(/^(phường|xã|thị trấn|p\.|x\.)\s+/i, '').trim();
      const matchedWard = wards.find(w => w.toLowerCase() === cleanPart.toLowerCase() || w.toLowerCase() === wardName.toLowerCase());
      if (matchedWard) return matchedWard;

      if (typeof AddressFuzzy !== 'undefined') {
        const matchRes = AddressFuzzy.findBestMatch(cleanPart, wards, 0.75);
        if (matchRes.match) return matchRes.match;
      }

      return wardName;
    },

    findDistrictByWard(provinceName, wardName) {
      if (!provinceName || !wardName || typeof ADM_DB === 'undefined' || !ADM_DB.districts) return "";
      const stdProv = this.getStandardProvince(provinceName);
      const districtsOfProv = ADM_DB.districts[stdProv] || [];
      
      const cleanWard = wardName.replace(/^(phường|xã|thị trấn|p\.|x\.)\s+/i, '').trim().toLowerCase();
      
      const matches = [];
      for (const dist of districtsOfProv) {
        const distWards = ADM_DB.wards ? (ADM_DB.wards[stdProv + "|" + dist.name] || ADM_DB.wards[dist.name] || []) : [];
        const found = distWards.some(w => w.toLowerCase() === cleanWard || w.toLowerCase() === wardName.toLowerCase());
        if (found) {
          matches.push(dist.name);
        }
      }
      
      if (matches.length === 1) {
        return matches[0];
      }
      return matches.length > 0 ? matches[0] : "";
    }
  };

  globalThis.AddressAliases = AddressAliases;
})();
