(() => {
  const AddressNormalizer = {
    applyShopAliases(address, customAliases = null, customGlobalAliases = null) {
      if (!address) return "";
      let str = address;
      const shopAliases = customAliases || (globalThis.__SHOP_ADDRESS_ALIASES_CACHE__ || []);
      const globalAliases = customGlobalAliases || (globalThis.__GLOBAL_ADDRESS_ALIASES_CACHE__ || []);

      // 1. Áp dụng từ điển riêng của Shop trước (Độ ưu tiên cao nhất: Shop có thể ghi đè)
      if (Array.isArray(shopAliases) && shopAliases.length > 0) {
        str = this._replaceAliasList(str, shopAliases);
      }

      // 2. Áp dụng từ điển Toàn Hệ Thống (Global Rules được Admin kiểm duyệt)
      if (Array.isArray(globalAliases) && globalAliases.length > 0) {
        str = this._replaceAliasList(str, globalAliases);
      }

      return str;
    },

    _replaceAliasList(text, list) {
      let str = text;
      for (const item of list) {
        if (!item || !item.original || !item.mapping) continue;
        const orig = String(item.original).trim();
        const map = String(item.mapping).trim();
        if (!orig || !map) continue;

        // Escape regex special characters
        const escaped = orig.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        try {
          const regex = new RegExp(`(?<!\\p{L})${escaped}(?!\\p{L})`, 'gui');
          str = str.replace(regex, map);
        } catch (_) {
          const fallbackRegex = new RegExp(`(^|[^a-zA-Z0-9À-ỹ])${escaped}([^a-zA-Z0-9À-ỹ]|$)`, 'gi');
          str = str.replace(fallbackRegex, `$1${map}$2`);
        }
      }
      return str;
    },


    normalize(address, customAliases = null) {
      if (!address) return "";
      
      // 0. Áp dụng từ điển viết tắt đặc thù của Shop (từ Supabase Cloud / local cache)
      let clean = this.applyShopAliases(address, customAliases);

      // 1. Đưa về Unicode NFC chuẩn
      clean = clean.normalize('NFC').trim().toLowerCase();

      // Thêm khoảng trắng trước dấu mở ngoặc nếu bị dính liền (vd: "63b(đối diện 90c)" -> "63b (đối diện 90c)")
      clean = clean.replace(/([a-zA-Z0-9À-ỹ])\(/g, '$1 (');
      
      // Xóa các ghi chú trong ngoặc ở đuôi CHỈ KHI là ghi chú hành chính/hội thoại (không xóa mốc định vị nhà như: đối diện, gần, cạnh...)
      clean = clean.replace(/\s*\(\s*(?:địa\s*chỉ\s*)?(?:sau\s*)?(?:sáp\s*nhập|xác\s*nhập|cũ|mới|giao\s*giờ|đã\s*sáp\s*nhập|hành\s*chính)[^)]*\)\s*$/gi, '');
      clean = clean.replace(/\s*\(\s*(?!(?:đối\s*diện|gần|cạnh|sau\s*lưng|ngõ|ngách|hẻm|số\s*cũ|tầng|phòng|toà|tòa|lầu|khu))[^)]*\)\s*$/gi, '');

      // Xóa các đuôi hội thoại thừa (vd: "e nhé", "em nha", "nhé shop", v.v.)
      clean = clean.replace(/(?:\s+|[,\.\-\u2013\u2022]\s*)(?<!\p{L})(?:(?:giao|ship|gửi)\s+(?:nhanh|gấp|cho\s+em|cho\s+mình|e|em)\s+)?(?:e\s+nhé|em\s+nhé|e\s+nha|em\s+nha|nhé\s+e|nhé\s+em|nha\s+e|nha\s+em|nhé|nha(?!\s+(?:trang|xá|mần|bè|nam|bắc|tây|đông|trung))|nghe|ơi|nhé\s+bạn|nhé\s+shop|nhé\s+ad|nhé\s+anh|nhé\s+chị|nhé\s+ạ|nha\s+ạ|(?:cảm|cám)\s*ơn|ạ\s*$|dạ\s*$)(?!\p{L}).*$/giu, '');

      // Chuẩn hóa vị trí dấu thanh tiếng Việt (kiểu gõ cũ hoà, hoá, thuỷ, khoẻ -> hòa, hóa, thủy, khỏe).
      // CHỈ áp dụng khi vần "oa/oe/uy" đứng cuối âm tiết (không theo sau bởi chữ cái khác)
      // để tránh làm hỏng tên đường/phường phổ biến: Hoàng -> Hòang, Khoái -> Khóai,
      // Quỳnh -> Qùynh, Huỳnh -> Hùynh, toán -> tóan, ngoài -> ngòai.
      // Với "quy" (qu + y), "u" là phụ âm đệm nên dấu thanh luôn nằm ở "y": quý, quỳ, quỳnh...
      clean = clean
        .replace(/oà(?!\p{L})/gu, 'òa').replace(/oá(?!\p{L})/gu, 'óa').replace(/oả(?!\p{L})/gu, 'ỏa')
        .replace(/oã(?!\p{L})/gu, 'õa').replace(/oạ(?!\p{L})/gu, 'ọa')
        .replace(/oè(?!\p{L})/gu, 'òe').replace(/oé(?!\p{L})/gu, 'óe').replace(/oẻ(?!\p{L})/gu, 'ỏe')
        .replace(/oẽ(?!\p{L})/gu, 'õe').replace(/oẹ(?!\p{L})/gu, 'ọe')
        .replace(/(?<!q)uỳ(?!\p{L})/gu, 'ùy').replace(/(?<!q)uý(?!\p{L})/gu, 'úy')
        .replace(/(?<!q)uỷ(?!\p{L})/gu, 'ủy').replace(/(?<!q)uỹ(?!\p{L})/gu, 'ũy')
        .replace(/(?<!q)uỵ(?!\p{L})/gu, 'ụy');

      // Xóa tiền tố nhãn địa chỉ như "đ/c", "d/c", "dc", "đc", "địa chỉ:" trước khi xử lý dấu gạch chéo
      clean = clean.replace(/(?<![\p{L}\d])(?:đ\/c|d\/c|dc|đc|địa\s*chỉ)\s*[:\s\-•]*/giu, '');

      // Chuyển đổi dấu gạch chéo '/' phân cách giữa các cấp (vd: xóm vực/vân từ/ chuyên mỹ/ hà nội, p12/q10/hcm) thành dấu phẩy
      // Nhưng giữ nguyên số nhà / kiệt / hẻm dạng 12/3, 12a/3b, k18/h30/02, 25/h5/02
      clean = clean.replace(/\s*\/\s*/g, (match, offset, str) => {
        const leftSeg = str.slice(0, offset).match(/[^\s,\/]+$/)?.[0] || '';
        const rightSeg = str.slice(offset + match.length).match(/^[^\s,\/]+/)?.[0] || '';
        const isHousePartLeft = /^(?:[a-z]{1,2})?\d+[a-z]?$/i.test(leftSeg);
        const isHousePartRight = /^(?:[a-z])?\d+[a-z]?$/i.test(rightSeg);
        const isAdminPair = /^(?:p|q)\d{1,2}$/i.test(leftSeg) && /^(?:q|p)\d{1,2}$/i.test(rightSeg);
        if (isHousePartLeft && isHousePartRight && !isAdminPair) {
          return '/';
        }
        return ', ';
      });

      // 2. Chuẩn hóa các viết tắt đơn lẻ có ranh giới từ (sử dụng Unicode property escape để tránh lỗi dấu tiếng Việt)
      // Cần thực hiện trước khi biến đổi dấu chấm thành dấu phẩy để tránh "tp. cần thơ" thành "thành phố, cần thơ"
      clean = clean.replace(/(?<![\p{L}\d\/])tp(?:\.\s*|\s+)(?=\p{L})/gu, 'thành phố ');
      clean = clean.replace(/(?<![\p{L}\d\/])tx(?:\.\s*|\s+)(?=\p{L})/gu, 'thị xã ');
      clean = clean.replace(/(?<![\p{L}\d\/])tt(?:\.\s*|\s+)(?=\p{L})/gu, 'thị trấn ');
      // Chỉ mở rộng "p" khi là viết tắt hành chính có dấu chấm/khoảng trắng.
      // Chuỗi dính từ 3 chữ số trở lên như P705 thường là số phòng, không phải phường.
      clean = clean.replace(/(?<![\p{L}\d\/])p(?:\.\s*|\s+)(?=\p{L}(?!\.)|\d{1,2}\b)/gu, 'phường ');
      clean = clean.replace(/(?<![\p{L}\d\/])q(?:\.\s*|\s+)(?=\p{L}(?!\.)|\d{1,2}\b)/gu, 'quận ');
      // Chỉ mở rộng "h." có dấu chấm (tránh nhầm "Ea H Leo" / "Ea H'Leo" thành "Ea Huyện Leo").
      clean = clean.replace(/(?<![\p{L}\d\/])h\.\s*(?=\p{L}(?!\.))/gu, 'huyện ');
      clean = clean.replace(/(?<![\p{L}\d\/])x(?:\.\s*|\s+)(?=\p{L}(?!\.))/gu, 'xã ');

      // 3. Chuyển đổi các ký tự phân cách cấp hành chính (dấu gạch nối '-' và dấu chấm '.' giữa các cụm từ) thành dấu phẩy ','
      clean = clean.replace(/\s*-\s*/g, ', ');
      clean = clean.replace(/\s*\.\s*(?=[a-zA-ZÀ-ỹ])/g, ', ');
      clean = clean.replace(/[;\\_]+/g, ' ');
      clean = clean.replace(/,+/g, ',');
      clean = clean.replace(/\s+/g, ' ');
      
      // 4. Chuẩn hóa dạng viết tắt dính số (vd: q1 -> quận 1, p12 -> phường 12), không đụng vào mã kiệt/hẻm có '/'
      clean = clean.replace(/(?<![\p{L}\d\/])q([0-9]{1,2})(?![\p{L}\d\/])/gu, 'quận $1');
      clean = clean.replace(/(?<![\p{L}\d\/])p([0-9]{1,2})(?![\p{L}\d\/])/gu, 'phường $1');
      
      return clean.trim();
    },

    preserveComplete(rawAddress, normalizedAddress) {
      const raw = String(rawAddress || '').trim();
      const normalized = String(normalizedAddress || '').trim();
      if (!raw) return normalized;
      if (!normalized) return raw;

      const compact = value => value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
      const rawCompact = compact(raw);
      const normalizedCompact = compact(normalized);

      // Kết quả chuẩn hóa chỉ được thay địa chỉ gốc khi không làm mất một phần đáng kể dữ liệu.
      // Đặc biệt bảo vệ các chuỗi không dấu phẩy mà Address Engine có thể cắt giữa tên phường/quận.
      if (normalizedCompact.length < rawCompact.length * 0.82) return raw;
      if (rawCompact.startsWith(normalizedCompact) && normalizedCompact.length < rawCompact.length) return raw;
      return normalized;
    }
  };

  globalThis.AddressNormalizer = AddressNormalizer;
})();
