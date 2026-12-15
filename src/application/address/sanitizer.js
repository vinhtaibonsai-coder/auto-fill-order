/**
 * Address Sanitizer & Deduplicator
 * Xử lý triệt để hiện tượng lặp địa chỉ do cơ chế cũ lưu trữ hoặc ghép nối chuỗi
 * (Ví dụ: "... Ninh Kiều, Ninh Kiều, An Cư, TP. Cần Thơ, P. Ninh Kiều, Q. Ninh Kiều...")
 */
(() => {
  const stripAccents = (str) => {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  };

  const getAdminType = (str) => {
    const norm = stripAccents(str);
    if (/^(?:tinh|t)\s+/i.test(norm)) return 'province';
    if (/^(?:quan|huyen|thi\s*xa|tx|q|h)\s+/i.test(norm)) return 'district';
    if (/^(?:phuong|xa|thi\s*tran|p|x|tt)\s+/i.test(norm)) return 'ward';
    if (/^(?:thanh\s*pho|tp)\s+/i.test(norm)) return 'city';
    return 'none';
  };

  const getCoreAdminName = (str) => {
    return String(str || '')
      .trim()
      .replace(/^(thành phố|tỉnh|quận|huyện|thị xã|phường|xã|thị trấn|tp\.?|q\.?|h\.?|p\.?|tx\.?|tt\.?)\s+/i, '')
      .trim();
  };

  const isStreetSegment = (str) => {
    const norm = stripAccents(str);
    const normNoCity = norm.replace(/\b(?:thanh\s*pho|tp)\b/gi, '').trim();
    if (/\b(?:so|nha|ngo|ngach|hem|kiet|duong|pho|to|thon|xom|ap|ban|cum|toa|chung\s*cu|kdt|khu\s*do\s*thi|can\s*ho|lo|tang|phong|km)\b/i.test(normNoCity)) {
      return true;
    }
    if (/^\d+[a-z]?[\/\.-]?/i.test(normNoCity)) {
      return true;
    }
    return false;
  };

  const escapeReg = (str) => {
    return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  };

  const AddressSanitizer = {
    /**
     * Khử lặp các phân đoạn (segments) trong chuỗi địa chỉ
     * @param {string} rawAddr - Chuỗi địa chỉ thô
     * @returns {string} Chuỗi địa chỉ đã được làm sạch và khử lặp
     */
    deduplicate(rawAddr) {
      if (!rawAddr || typeof rawAddr !== 'string') return '';
      let text = rawAddr.trim();
      if (!text || text === 'không tìm thấy') return text;

      // 1. Kiểm tra nếu chuỗi bị nhân đôi nguyên khối (A + A)
      const halfLen = Math.floor(text.length / 2);
      for (let len = halfLen; len >= 10; len--) {
        const part1 = text.slice(0, len).trim();
        const rest = text.slice(len).trim();
        if (rest.startsWith(part1)) {
          text = part1 + rest.slice(part1.length);
          break;
        }
      }

      // 2. Tách theo dấu phẩy
      const rawSegments = text.split(',').map(s => s.trim()).filter(Boolean);
      if (rawSegments.length <= 1) {
        return text;
      }

      const uniqueSegments = [];
      const seenRaw = new Set();
      const seenAdminUnits = []; // { coreNorm, type, isStreet }
      let seenProvince = false;
      const TERMINAL_CITIES = new Set(['ho chi minh', 'ha noi', 'da nang', 'hai phong', 'can tho']);

      for (let i = 0; i < rawSegments.length; i++) {
        const seg = rawSegments[i];
        const segNorm = stripAccents(seg);

        if (seenRaw.has(segNorm)) continue;

        const isStreet = isStreetSegment(seg);
        const adminType = getAdminType(seg);
        const coreName = getCoreAdminName(seg);
        const coreNorm = stripAccents(coreName);

        // Bỏ qua các đơn vị hành chính xuất hiện phía sau Tỉnh/TP trực thuộc Trung Ương
        // (Khắc phục triệt để hiện tượng lồng ghép chuỗi từ dropdown bưu cục hoặc parse lặp)
        if (seenProvince && !isStreet && (adminType === 'ward' || adminType === 'district' || adminType === 'city' || adminType === 'province')) {
          continue;
        }

        // Bỏ qua phân đoạn hành chính nếu đã nằm trọn vẹn trong một phân đoạn phía trước
        if (!isStreet && adminType !== 'none' && uniqueSegments.some(prev => stripAccents(prev).includes(segNorm))) {
          continue;
        }

        if (coreNorm.length >= 2 && !/^\d+$/.test(coreNorm)) {
          const isDuplicate = seenAdminUnits.some(prev => {
            if (prev.coreNorm !== coreNorm) return false;

            // Nếu một trong hai là đường phố/số nhà -> KHÔNG coi là trùng lặp hành chính
            if (prev.isStreet || isStreet) return false;

            // Thành phố thuộc tỉnh vs Tỉnh cùng tên: Chỉ hợp lệ nếu TP đứng TRƯỚC Tỉnh (vd: TP Bắc Ninh, Tỉnh Bắc Ninh)
            // Tuyệt đối không hợp lệ nếu Tỉnh đứng trước TP (vd: Tỉnh Đồng Nai, Thành Phố Đồng Nai -> trùng lặp)
            if (prev.type === 'city' && adminType === 'province') {
              const PROVINCES_WITH_SAME_NAME_CITY = new Set([
                'bac ninh', 'bac giang', 'cao bang', 'ha giang', 'hai duong', 'lang son',
                'ninh binh', 'thai binh', 'thai nguyen', 'tuyen quang', 'yen bai', 'ben tre',
                'ca mau', 'soc trang', 'tra vinh', 'vinh long', 'kon tum', 'quang ngai', 'tay ninh'
              ]);
              if (PROVINCES_WITH_SAME_NAME_CITY.has(coreNorm)) {
                return false;
              }
            }

            // Phường/Thị trấn vs Quận/Huyện/Thị xã cùng tên (vd: Phường Phú Mỹ vs Thị xã Phú Mỹ, TT Thường Tín vs Huyện Thường Tín) -> Hợp lệ
            if ((prev.type === 'ward' && (adminType === 'district' || adminType === 'city')) ||
                ((prev.type === 'district' || prev.type === 'city') && adminType === 'ward')) {
              return false;
            }

            // Quận/Huyện vs Tỉnh cùng tên (vd: Huyện Tây Ninh vs Tỉnh Tây Ninh) -> Hợp lệ
            if ((prev.type === 'district' && adminType === 'province') || (prev.type === 'province' && adminType === 'district')) {
              return false;
            }

            // Cùng loại tiền tố hoặc một bên không có tiền tố -> Thực sự trùng lặp
            return true;
          });

          if (isDuplicate) {
            continue;
          }

          seenAdminUnits.push({ coreNorm, type: adminType, isStreet });
        }

        seenRaw.add(segNorm);
        uniqueSegments.push(seg);
        if (!isStreet && (adminType === 'province' || (adminType === 'city' && TERMINAL_CITIES.has(coreNorm)))) {
          seenProvince = true;
        }
      }

      // 3. Ghép lại
      let result = uniqueSegments.join(', ');
      result = result.replace(/,\s*,+/g, ',').replace(/^,\s*/, '').replace(/,\s*$/, '').trim();
      return result || text;
    },

    /**
     * Làm sạch object địa chỉ trước khi lưu hoặc hiển thị
     * Tách bỏ phần ward/district/province bị dính vào street
     */
    cleanObject(addrObj) {
      if (!addrObj || typeof addrObj !== 'object') return addrObj;

      let street = String(addrObj.street || '').trim();
      let ward = String(addrObj.ward || '').trim();
      let district = String(addrObj.district || '').trim();
      let province = String(addrObj.province || '').trim();
      let fullAddress = String(addrObj.fullAddress || addrObj.address || '').trim();

      street = this.deduplicate(street);
      fullAddress = this.deduplicate(fullAddress);

      // Cắt bỏ province, district, ward khỏi đuôi street nếu bị dính (đa vòng lặp để xử lý mọi thứ tự)
      let prevStreet = '';
      let passes = 0;
      while (prevStreet !== street && passes < 4) {
        prevStreet = street;
        passes++;
        [province, district, ward].forEach(unit => {
          if (!unit || !street) return;
          const core = getCoreAdminName(unit);
          street = street.replace(new RegExp('[,\\s]*' + escapeReg(unit) + '[,\\s]*$', 'i'), '').trim();
          if (core && core.length >= 2) {
            const candidate = street.replace(new RegExp('[,\\s]*(?:thành phố|tỉnh|quận|huyện|thị xã|phường|xã|thị trấn|tp\\.?|q\\.?|h\\.?|p\\.?|tx\\.?\\s*)?\\s*' + escapeReg(core) + '[,\\s]*$', 'i'), '').trim();
            // Không cắt nếu sau khi cắt street bị cụt lủn thành từ loại đường (vd: "Số 45 Đại lộ", "Đường", "Phố")
            const isTruncatedStreetPrefix = /^(?:(?:số\s*)?\d+[a-z]?[\/\.-]?\d*\s+)?(?:đại\s*lộ|dai\s*lo|đường|duong|phố|pho|ngõ|ngo|ngách|ngach|hẻm|hem|kiệt|kiet)\s*$/i.test(candidate);
            if (!isTruncatedStreetPrefix) {
              street = candidate;
            }
          }
        });
        street = street.replace(/[\s,]+(?:phường|phuong|xã|xa|thị trấn|thi tran|quận|quan|huyện|huyen|thị xã|thi xa|tỉnh|tinh|thành phố|thanh pho|tp\.?|q\.?|h\.?|p\.?|tx\.?)[\s,]*$/i, '').trim();
        street = street.replace(/,\s*$/, '').trim();
      }

      // Xây dựng lại fullAddress sạch sẽ
      const parts = [];
      if (street) parts.push(street);
      if (ward) parts.push(ward);
      if (district) parts.push(district);
      if (province) parts.push(province);

      const combined = this.deduplicate(parts.join(', '));

      return {
        ...addrObj,
        street: street || addrObj.street || '',
        ward: ward || addrObj.ward || '',
        district: district || addrObj.district || '',
        province: province || addrObj.province || '',
        fullAddress: combined || fullAddress || '',
        full_address: combined || fullAddress || '',
        address: combined || fullAddress || '',
        isTwoLevel: Boolean(addrObj.isTwoLevel || (!district && ward && province))
      };
    }
  };

  if (typeof globalThis !== 'undefined') {
    globalThis.AddressSanitizer = AddressSanitizer;
  }
  if (typeof window !== 'undefined') {
    window.AddressSanitizer = AddressSanitizer;
  }
})();

