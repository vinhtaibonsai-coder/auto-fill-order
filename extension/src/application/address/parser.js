(() => {
  const normTone = (str) => {
    if (!str) return "";
    return String(str).normalize('NFC').toLowerCase()
      .replace(/oà(?!\p{L})/gu, 'òa').replace(/oá(?!\p{L})/gu, 'óa').replace(/oả(?!\p{L})/gu, 'ỏa')
      .replace(/oã(?!\p{L})/gu, 'õa').replace(/oạ(?!\p{L})/gu, 'ọa')
      .replace(/oè(?!\p{L})/gu, 'òe').replace(/oé(?!\p{L})/gu, 'óe').replace(/oẻ(?!\p{L})/gu, 'ỏe')
      .replace(/oẽ(?!\p{L})/gu, 'õe').replace(/oẹ(?!\p{L})/gu, 'ọe')
      .replace(/(?<!q)uỳ(?!\p{L})/gu, 'ùy').replace(/(?<!q)uý(?!\p{L})/gu, 'úy')
      .replace(/(?<!q)uỷ(?!\p{L})/gu, 'ủy').replace(/(?<!q)uỹ(?!\p{L})/gu, 'ũy')
      .replace(/(?<!q)uỵ(?!\p{L})/gu, 'ụy');
  };

  const _foldKey = (str) => String(str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').toLowerCase().replace(/\s+/g, ' ').trim();
  const _stripWardAdmin = (str) => String(str || '').replace(/^(phường|xã|thị trấn|thị xã|đặc khu|p\.|x\.)\s+/i, '').trim();
  const _stripProvAdmin = (str) => String(str || '').replace(/^(tỉnh|thành phố|tp\.?|t\.?)\s+/i, '').trim();
  // So khớp tên có/không dấu nháy, gạch nối, khoảng trắng: "Ea H Leo" ~ "Ea H'Leo", "Chân Mây - Lăng Cô" ~ "Chân Mây – Lăng Cô".
  const compactNameKey = (str) => normTone(_stripWardAdmin(str)).replace(/[\s'’‘`.\-–—]/g, '');

  function getSplitStreetIndex(newAdmDb) {
    if (!newAdmDb || !newAdmDb.split_streets) return null;
    if (newAdmDb._splitStreetIndex) return newAdmDb._splitStreetIndex;
    const index = new Map();
    for (const item of (newAdmDb.split_streets.old_wards || [])) {
      const provKey = _foldKey(_stripProvAdmin(item.province));
      const nameKey = _foldKey(_stripWardAdmin(item.old_name));
      if (!provKey || !nameKey) continue;
      const key = provKey + '|' + nameKey;
      const streets = Object.entries(item.streets || {})
        .map(([k, v]) => [String(k || '').toLowerCase(), String(v || '')])
        .filter(([k, v]) => k.length >= 3 && v)
        .sort((a, b) => b[0].length - a[0].length);
      if (!index.has(key)) index.set(key, []);
      index.get(key).push(...streets);
    }
    try { newAdmDb._splitStreetIndex = index; } catch (_) {}
    return index;
  }

  // Xã cũ bị chia thành nhiều xã mới: nếu tên đường duy nhất khớp một đích thì trả mã xã mới,
  // còn lại trả null để parser coi là mơ hồ và không đoán bừa.
  function resolveSplitWardByStreet(newAdmDb, province, wardPart, streetText) {
    if (!streetText) return null;
    const index = getSplitStreetIndex(newAdmDb);
    if (!index) return null;
    const provKey = _foldKey(_stripProvAdmin(province));
    const nameKey = _foldKey(_stripWardAdmin(wardPart));
    const streets = index.get(provKey + '|' + nameKey);
    if (!streets || !streets.length) return null;
    const compact = _foldKey(streetText).replace(/[^a-z0-9]/g, '');
    if (!compact) return null;
    const matched = streets.filter(([k]) => compact.includes(k));
    if (!matched.length) return null;
    // Bỏ key ngắn bị phủ bởi key dài hơn (vd sanho1 nằm trong sanho10)
    const filtered = matched.filter(([k]) => !matched.some(([k2]) => k2.length > k.length && k2.includes(k)));
    const targets = [...new Set(filtered.map(([, code]) => code))];
    return targets.length === 1 ? targets[0] : null;
  }

  const AddressParser = {
    tryToSplitWithoutCommas(addressStr, alreadyNormalized = false) {
      if (typeof ADM_DB === 'undefined') return { street: addressStr, ward: "", district: "", province: "" };
      if (!alreadyNormalized && typeof AddressNormalizer !== 'undefined' && typeof AddressNormalizer.normalize === 'function') {
        addressStr = AddressNormalizer.normalize(addressStr);
      }
      let s = addressStr.trim();
      let province = "";
      let district = "";
      let ward = "";
      let street = "";
      
      let foundProv = null;
      let sLow = normTone(s);
      const _strip = (val) => String(val || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').toLowerCase();
      let sLowStrip = _strip(s);
      
      for (const prov of ADM_DB.provinces) {
        const pName = prov.name.toLowerCase();
        const pNameNoPrefix = prov.name.replace(/^(tỉnh|thành phố|tp\.?|t\.?)\s+/i, '').trim().toLowerCase();
        const aliases = (prov.aliases || []).map(a => a.toLowerCase());
        const candidateNames = [pName, pNameNoPrefix, ...aliases].filter(Boolean);
        candidateNames.sort((a,b) => b.length - a.length);
        
        for (const cand of candidateNames) {
          const candNorm = normTone(cand);
          const candStrip = _strip(cand);
          let idx = sLow.lastIndexOf(candNorm);
          let mLen = candNorm.length;
          if (idx === -1) {
            idx = sLowStrip.lastIndexOf(candStrip);
            mLen = candStrip.length;
          }
          if (idx !== -1 && (idx === 0 || sLow[idx - 1] === ' ' || sLow[idx - 1] === ',')) {
            const after = sLow.substring(idx + mLen).trim();
            if (!after || /^(?:đơn|ko|không|chưa|nhé|nha|nghe|ơi|ạ|dạ|cho|xem|giao|kiểm)(?!\p{L})/iu.test(after)) {
              let startIndex = idx;
              const beforeStr = s.substring(0, idx).trimEnd();
              const beforeClean = beforeStr.replace(/[,\s\-]+$/, '');
              const prefixMatch = beforeClean.match(/(?:(?:\b|\s+)(?:tỉnh|tinh|thành\s*phố|thanh\s*pho|tp\.?|t\.)|(?:\b|\s+)[t])$/i);
              if (prefixMatch) {
                startIndex = beforeClean.length - prefixMatch[0].length;
              }
              foundProv = { name: prov.name, length: mLen, index: startIndex };
              break;
            }
          }
        }
        if (foundProv) break;
      }
      
      if (foundProv) {
        province = foundProv.name;
        s = s.substring(0, foundProv.index).trim().replace(/[,\s\-]+$/, '');
        sLow = normTone(s);
        sLowStrip = _strip(s);
        
        const districts = ADM_DB.districts[province] || [];
        let foundDist = null;
        for (const dist of districts) {
          const dName = dist.name.toLowerCase();
          const dNameNoPrefix = dist.name.replace(/^(quận|huyện|thị xã|thành phố|tp\.?)\s+/i, '').trim().toLowerCase();
          const aliases = (dist.aliases || []).map(a => a.toLowerCase());
          const candidateNames = [dName, dNameNoPrefix, ...aliases].filter(Boolean);
          candidateNames.sort((a,b) => b.length - a.length);
          
          for (const cand of candidateNames) {
            const candNorm = normTone(cand);
            const candStrip = _strip(cand);
            let matchEnd = sLow.endsWith(candNorm);
            let matchStrip = sLowStrip.endsWith(candStrip);
            if (matchEnd || matchStrip) {
              let mLen = matchEnd ? candNorm.length : candStrip.length;
              let idx = s.length - mLen;
              if (idx === 0 || sLow[idx - 1] === ' ' || sLow[idx - 1] === ',') {
                const beforeStr = s.substring(0, idx).trimEnd();
                const beforeClean = beforeStr.replace(/[,\s\-]+$/, '');
                // Nếu ngay trước tên có tiền tố phường/xã (vd: "xã chợ mới") -> Đây là Phường/Xã, KHÔNG phải Quận/Huyện
                const isWardPrefix = /(?:(?:\b|\s+)(?:phường|phuong|xã|xa|thị\s*trấn|thi\s*tran|p\.?|x\.?|tt\.?)|(?:\b|\s+)[px])$/i.test(beforeClean);
                if (!isWardPrefix) {
                  let startIndex = idx;
                  const prefixMatch = beforeClean.match(/(?:(?:\b|\s+)(?:quận|quan|huyện|huyen|thị\s*xã|thi\s*xa|thành\s*phố|thanh\s*pho|tp\.?|q\.|h\.)|(?:\b|\s+)[qh])$/i);
                  if (prefixMatch) {
                    startIndex = beforeClean.length - prefixMatch[0].length;
                  }
                  foundDist = { name: dist.name, length: mLen, index: startIndex };
                  break;
                }
              }
            }
          }
          if (foundDist) break;
        }
        
        if (foundDist) {
          district = foundDist.name;
          s = s.substring(0, foundDist.index).trim().replace(/[,\s\-]+$/, '');
          sLow = normTone(s);
          sLowStrip = _strip(s);
          
          const key = province + "|" + district;
          const wards = ADM_DB.wards[key] || ADM_DB.wards[district] || [];
          let foundWard = null;
          for (const w of wards) {
            const wName = w.toLowerCase();
            const wNameNoPrefix = w.replace(/^(phường|xã|thị trấn|p\.|x\.)\s+/i, '').trim().toLowerCase();
            const candidateNames = [wName, wNameNoPrefix].filter(Boolean);
            candidateNames.sort((a,b) => b.length - a.length);
            
            for (const cand of candidateNames) {
              const candNorm = normTone(cand);
              const candStrip = _strip(cand);
              let matchEnd = sLow.endsWith(candNorm);
              let matchStrip = sLowStrip.endsWith(candStrip);
              if (matchEnd || matchStrip) {
                let mLen = matchEnd ? candNorm.length : candStrip.length;
                let idx = s.length - mLen;
                if (idx === 0 || sLow[idx - 1] === ' ' || sLow[idx - 1] === ',') {
                  let startIndex = idx;
                  const beforeStr = s.substring(0, idx).trimEnd();
                  const beforeClean = beforeStr.replace(/[,\s\-]+$/, '');
                  const prefixMatch = beforeClean.match(/(?:(?:\b|\s+)(?:phường|phuong|xã|xa|thị\s*trấn|thi\s*tran|p\.?|x\.?|tt\.?)|(?:\b|\s+)[px])$/i);
                  if (prefixMatch) {
                    startIndex = beforeClean.length - prefixMatch[0].length;
                  }
                  foundWard = { name: w, length: mLen, index: startIndex };
                  break;
                }
              }
            }
            if (foundWard) break;
          }
          
          if (foundWard) {
            ward = foundWard.name;
            street = s.substring(0, foundWard.index).trim().replace(/[,\s\-]+$/, '');
            street = street.replace(/[\s,]+(?:phường|phuong|xã|xa|thị trấn|thi tran|quận|quan|huyện|huyen|thị xã|thi xa|tỉnh|tinh|thành phố|thanh pho|tp\.?|q\.?|h\.?|p\.?|tx\.?)[\s,]*$/i, '').trim();
          } else {
            street = s;
          }
        } else {
          // Thử tìm phường/xã trực tiếp thuộc tỉnh khi không có quận/huyện trong chuỗi (Hỗ trợ cả NEW_ADM_DB 2 cấp)
          let foundWard = null;
          let newAdmDb = null;
          if (typeof globalThis !== 'undefined' && globalThis.NEW_ADM_DB) newAdmDb = globalThis.NEW_ADM_DB;
          else if (typeof window !== 'undefined' && window.NEW_ADM_DB) newAdmDb = window.NEW_ADM_DB;
          else if (typeof NEW_ADM_DB !== 'undefined') newAdmDb = NEW_ADM_DB;

          if (newAdmDb) {
            const _pp = (val) => _strip(val).replace(/^(tinh|thanh pho|tp\.?|t\.?)\s+/, '').trim();
            const matchProv = newAdmDb.provinces.find(p => _pp(p.name) === _pp(province));
            if (matchProv) {
              const newWards = newAdmDb.wards[matchProv.name] || [];
              for (const nw of newWards) {
                const nwName = nw.name.toLowerCase();
                const nwNameNoPrefix = nw.name.replace(/^(phường|xã|thị trấn|p\.|x\.)\s+/i, '').trim().toLowerCase();
                const candidateNames = [nwName, nwNameNoPrefix];
                for (const cand of candidateNames) {
                  const candNorm = normTone(cand);
                  const candStrip = _strip(cand);
                  let matchEnd = sLow.endsWith(candNorm);
                  let matchStrip = sLowStrip.endsWith(candStrip);
                  if (matchEnd || matchStrip) {
                    let mLen = matchEnd ? candNorm.length : candStrip.length;
                    let idx = s.length - mLen;
                    if (idx === 0 || sLow[idx - 1] === ' ' || sLow[idx - 1] === ',') {
                      let startIndex = idx;
                      const beforeStr = s.substring(0, idx).trimEnd();
                      const beforeClean = beforeStr.replace(/[,\s\-]+$/, '');
                      const prefixMatch = beforeClean.match(/(?:(?:\b|\s+)(?:phường|phuong|xã|xa|thị\s*trấn|thi\s*tran|p\.?|x\.?|tt\.?)|(?:\b|\s+)[px])$/i);
                      if (prefixMatch) {
                        startIndex = beforeClean.length - prefixMatch[0].length;
                      }
                      let assignedWardName = nw.name;
                      if (prefixMatch && /(?:phường|phuong|p\.?)/i.test(prefixMatch[0]) && /^xã\s+/i.test(nw.name)) {
                        assignedWardName = nw.name.replace(/^xã\s+/i, 'Phường ');
                      }
                      foundWard = { name: assignedWardName, distName: '', length: mLen, index: startIndex, isTwoLevel: true };
                      break;
                    }
                  }
                }
                if (foundWard) break;
              }
              // Khách ghi tên xã/phường cũ (không kèm quận/huyện): tra duy nhất theo old_units -> đơn vị 2 cấp mới
              if (!foundWard) {
                const oldCandidates = [];
                for (const nw of newWards) {
                  for (const ou of (nw.old_units || [])) {
                    const rawOld = String(ou || '');
                    if (/phần còn lại/i.test(rawOld)) continue;
                    const oldCore = normTone(rawOld.replace(/^(phường|xã|thị trấn|p\.|x\.)\s+/i, '').trim());
                    if (!oldCore) continue;
                    const oldStrip = _strip(oldCore);
                    const matchEnd = sLow.endsWith(oldCore);
                    const matchStrip = !matchEnd && sLowStrip.endsWith(oldStrip);
                    if (!matchEnd && !matchStrip) continue;
                    const mLen = matchEnd ? oldCore.length : oldStrip.length;
                    const idx = s.length - mLen;
                    if (!(idx === 0 || sLow[idx - 1] === ' ' || sLow[idx - 1] === ',')) continue;
                    let startIndex = idx;
                    const beforeClean = s.substring(0, idx).trimEnd().replace(/[,\s\-]+$/, '');
                    const prefixMatch = beforeClean.match(/(?:(?:\b|\s+)(?:phường|phuong|xã|xa|thị\s*trấn|thi\s*tran|p\.?|x\.?|tt\.?)|(?:\b|\s+)[px])$/i);
                    if (prefixMatch) startIndex = beforeClean.length - prefixMatch[0].length;
                    // Ưu tiên tên đường cụ thể khi xã cũ bị chia thành nhiều xã mới
                    const splitTargetCode = resolveSplitWardByStreet(newAdmDb, province, s.substring(startIndex), s.substring(0, startIndex));
                    if (splitTargetCode) {
                      const targetWard = newWards.find(w => w.code === splitTargetCode);
                      if (targetWard) {
                        foundWard = { name: targetWard.name, distName: '', index: startIndex, isTwoLevel: true };
                        break;
                      }
                    }
                    if (!oldCandidates.some(c => c.name === nw.name)) {
                      oldCandidates.push({ name: nw.name, distName: '', index: startIndex, isTwoLevel: true });
                    }
                  }
                  if (foundWard) break;
                }
                if (!foundWard && oldCandidates.length === 1) {
                  foundWard = oldCandidates[0];
                }
              }
            }
          }

          if (!foundWard) {
            for (const dist of districts) {
              const key = province + "|" + dist.name;
              const wards = ADM_DB.wards[key] || ADM_DB.wards[dist.name] || [];
              for (const w of wards) {
                const wName = w.toLowerCase();
                const wNameNoPrefix = w.replace(/^(phường|xã|thị trấn|p\.|x\.)\s+/i, '').trim().toLowerCase();
                const candidateNames = [wName, wNameNoPrefix].filter(Boolean);
                candidateNames.sort((a,b) => b.length - a.length);
                
                for (const cand of candidateNames) {
                  const candNorm = normTone(cand);
                  const candStrip = _strip(cand);
                  let matchEnd = sLow.endsWith(candNorm);
                  let matchStrip = sLowStrip.endsWith(candStrip);
                  if (matchEnd || matchStrip) {
                    let mLen = matchEnd ? candNorm.length : candStrip.length;
                    let idx = s.length - mLen;
                    if (idx === 0 || sLow[idx - 1] === ' ' || sLow[idx - 1] === ',') {
                      let startIndex = idx;
                      const beforeStr = s.substring(0, idx).trimEnd();
                      const beforeClean = beforeStr.replace(/[,\s\-]+$/, '');
                      const prefixMatch = beforeClean.match(/(?:(?:\b|\s+)(?:phường|phuong|xã|xa|thị\s*trấn|thi\s*tran|p\.?|x\.?|tt\.?)|(?:\b|\s+)[px])$/i);
                      if (prefixMatch) {
                        startIndex = beforeClean.length - prefixMatch[0].length;
                      }
                      foundWard = { name: w, distName: dist.name, length: mLen, index: startIndex };
                      break;
                    }
                  }
                }
                if (foundWard) break;
              }
              if (foundWard) break;
            }
          }

          if (foundWard) {
            ward = foundWard.name;
            district = foundWard.distName || "";
            street = s.substring(0, foundWard.index).trim().replace(/[,\s\-]+$/, '');
            street = street.replace(/[\s,]+(?:phường|phuong|xã|xa|thị trấn|thi tran|quận|quan|huyện|huyen|thị xã|thi xa|tỉnh|tinh|thành phố|thanh pho|tp\.?|q\.?|h\.?|p\.?|tx\.?)[\s,]*$/i, '').trim();
          } else {
            street = s;
          }
        }
      } else {
        street = s;
      }
      
      return { street, ward, district, province };
    },

    parse(normalizedAddress, alreadyNormalized = false) {
      if (!normalizedAddress) return { street: "", ward: "", district: "", province: "", confidence: 0 };
      if (!alreadyNormalized && typeof AddressNormalizer !== 'undefined' && typeof AddressNormalizer.normalize === 'function') {
        normalizedAddress = AddressNormalizer.normalize(normalizedAddress);
      }
      
      // Sửa lỗi dấu phẩy đặt sau tiền tố hành chính (vd: "66/4 Kp.6 Phường, Tân Mai" -> "66/4 Kp.6, Phường Tân Mai")
      normalizedAddress = String(normalizedAddress)
        .replace(/([^\s,]+)\s+(phường|phuong|xã|xa|thị\s*trấn|thi\s*tran|quận|quan|huyện|huyen|thị\s*xã|thi\s*xa|thành\s*phố|thanh\s*pho|tp\.?|q\.?|h\.?|p\.?|tx\.?)\s*,\s*([^\s,]+)/gi, '$1, $2 $3')
        .replace(/,\s*,+/g, ',').trim();

      // Phân tách qua dấu phẩy và lọc bỏ phần tử rác chỉ chứa từ khóa hành chính chung chung (ví dụ: "Phường", "Quận") do AI điền sai
      const parts = normalizedAddress.split(',')
        .map(p => {
          // Chỉ xóa các ngoặc đơn chứa ghi chú hành chính hoặc hội thoại thừa, giữ lại mốc định vị nhà (đối diện, gần, cạnh...)
          return p.replace(/\s*\(\s*(?:địa\s*chỉ\s*)?(?:sau\s*)?(?:sáp\s*nhập|xác\s*nhập|cũ|mới|giao\s*giờ|đã\s*sáp\s*nhập|hành\s*chính)[^)]*\)/gi, '').trim();
        })
        .filter(Boolean)
        .filter(p => {
          const lowP = p.toLowerCase();
          return !["phường", "quận", "xã", "huyện", "tỉnh", "thành phố", "tp", "p", "q", "x", "h"].includes(lowP);
        });
      if (parts.length === 0) return { street: "", ward: "", district: "", province: "", confidence: 0 };
      
      let province = "";
      let district = "";
      let ward = "";
      let street = "";
      let confidence = 0;
      let isTwoLevel = false;
      
      let currentIdx = parts.length - 1;
      
      // 1. Kiểm tra phần cuối cùng có phải là quốc gia
      if (currentIdx >= 0) {
        const lastPart = parts[currentIdx];
        if (["việt nam", "viet nam", "vn"].includes(lastPart)) {
          currentIdx--;
        }
      }
      
      // 2. Phân tích Tỉnh/Thành phố
      if (currentIdx >= 0) {
        const part = parts[currentIdx];
        const stdProv = AddressAliases.getStandardProvince(part);
        
        const cityToDistrictMapping = {
          "đà lạt": "Thành phố Đà Lạt",
          "nha trang": "Thành phố Nha Trang",
          "buôn ma thuột": "Thành phố Buôn Ma Thuột",
          "buon ma thuot": "Thành phố Buôn Ma Thuột",
          "vinh": "Thành phố Vinh",
          "huế": "Thành phố Huế",
          "hue": "Thành phố Huế",
          "quy nhơn": "Thành phố Quy Nhơn",
          "quy nhon": "Thành phố Quy Nhơn",
          "tuy hòa": "Thành phố Tuy Hòa",
          "tuy hoa": "Thành phố Tuy Hòa",
          "pleiku": "Thành phố Pleiku",
          "phan rang": "Thành phố Phan Rang - Tháp Chàm",
          "phan thiết": "Thành phố Phan Thiết",
          "phan thiet": "Thành phố Phan Thiết",
          "mỹ tho": "Thành phố Mỹ Tho",
          "my tho": "Thành phố Mỹ Tho",
          "long xuyên": "Thành phố Long Xuyên",
          "long xuyen": "Thành phố Long Xuyên",
          "rạch giá": "Thành phố Rạch Giá",
          "rach gia": "Thành phố Rạch Giá",
          "cao lãnh": "Thành phố Cao Lãnh",
          "cao lanh": "Thành phố Cao Lãnh",
          "hạ long": "Thành phố Hạ Long",
          "ha long": "Thành phố Hạ Long"
        };

        const isPrefixedNonProvince = /^(quận|huyện|thị xã|phường|xã|q\.|h\.|p\.|x\.|tx\.)\s/i.test(part);

        if (!isPrefixedNonProvince && stdProv && ADM_DB.provinces.some(p => p.name === stdProv)) {
          province = stdProv;
          confidence += 30;
          
          const cleanPart = part.trim().toLowerCase().replace(/^(thành phố|tp\.?)\s+/i, '').trim();
          if (cityToDistrictMapping[cleanPart]) {
            district = cityToDistrictMapping[cleanPart];
            confidence += 20;
          }
          currentIdx--;
        } else if (!isPrefixedNonProvince) {
          // Thử tìm khớp gần đúng tỉnh
          const provNames = ADM_DB.provinces.map(p => p.name);
          const matchRes = AddressFuzzy.findBestMatch(part, provNames, 0.75);
          if (matchRes.match) {
            province = matchRes.match;
            confidence += 25;
            
            const cleanPart = part.trim().toLowerCase().replace(/^(thành phố|tp\.?)\s+/i, '').trim();
            if (cityToDistrictMapping[cleanPart]) {
              district = cityToDistrictMapping[cleanPart];
              confidence += 20;
            }
            currentIdx--;
          }
        }

        // Nếu phần cuối không phải là Tỉnh (vd: text thiếu tỉnh, chỉ có "Quận Sơn Trà"), thử tìm District trên toàn quốc
        if (!province) {
          const cleanPart = part.replace(/^(quận|huyện|thị xã|thành phố|tp\.?|q\.?|h\.?)\s+/i, '').trim().toLowerCase();
          let foundDist = null;
          if (typeof ADM_DB !== 'undefined') {
            for (const provName of Object.keys(ADM_DB.districts || {})) {
              const dists = ADM_DB.districts[provName] || [];
              for (const dist of dists) {
                const dName = dist.name.toLowerCase();
                const dNameNoPrefix = dist.name.replace(/^(quận|huyện|thị xã|thành phố|tp\.?)\s+/i, '').trim().toLowerCase();
                const aliases = (dist.aliases || []).map(a => a.toLowerCase());
                if (dName === cleanPart || dNameNoPrefix === cleanPart || aliases.includes(cleanPart)) {
                  foundDist = { district: dist.name, province: provName };
                  break;
                }
              }
              if (foundDist) break;
            }
          }
          if (foundDist) {
            district = foundDist.district;
            province = foundDist.province;
            confidence += 40;
            currentIdx--;
          }
        }
      }
      
      // 3. Phân tích Quận/Huyện (chỉ thực hiện nếu chưa được nhận diện qua mapping)
      if (!district && province && currentIdx >= 0) {
        const part = parts[currentIdx];
        const stdDist = AddressAliases.getStandardDistrict(province, part);
        const districts = ADM_DB.districts[province] || [];
        if (stdDist && districts.some(d => d.name === stdDist)) {
          district = stdDist;
          confidence += 30;
          currentIdx--;
        } else {
          const isWardPrefixed = /^(phường|xã|thị trấn|p\.|x\.)\s/i.test(part);
          const cleanPartLow = normTone(part.replace(/^(phường|xã|thị trấn|p\.|x\.)\s+/i, '').trim());

          // 3.0. Ưu tiên kiểm tra Đơn vị Hành chính Cấp 2 mới (NEW_ADM_DB 2025 trực thuộc Tỉnh/TP)
          let found2LevelWard = null;
          let matchedByOldUnit = false;
          let newAdmDb = null;
          if (typeof globalThis !== 'undefined' && globalThis.NEW_ADM_DB) newAdmDb = globalThis.NEW_ADM_DB;
          else if (typeof window !== 'undefined' && window.NEW_ADM_DB) newAdmDb = window.NEW_ADM_DB;
          else if (typeof NEW_ADM_DB !== 'undefined') newAdmDb = NEW_ADM_DB;

          if (newAdmDb) {
            const _pp = (val) => normTone(String(val || '')).replace(/^(tinh|thanh pho|tp\.?|t\.?)\s+/, '').trim();
            const matchProv = newAdmDb.provinces.find(p => _pp(p.name) === _pp(province));
            if (matchProv) {
              const newWards = newAdmDb.wards[matchProv.name] || [];
              found2LevelWard = newWards.find(w => {
                const nwClean = normTone(w.name.replace(/^(phường|xã|thị trấn|p\.|x\.)\s+/i, '').trim());
                return nwClean === cleanPartLow || normTone(w.name) === cleanPartLow;
              });
              if (!found2LevelWard) {
                const compactPart = compactNameKey(part);
                const compactMatches = newWards.filter(w => compactNameKey(w.name) === compactPart);
                if (compactPart && compactMatches.length === 1) found2LevelWard = compactMatches[0];
              }
              // Xã cũ bị chia thành nhiều xã mới: ưu tiên tên đường để xác định đích cụ thể.
              if (!found2LevelWard) {
                const splitStreetText = parts.slice(0, currentIdx).join(' ');
                const splitTargetCode = resolveSplitWardByStreet(newAdmDb, province, part, splitStreetText);
                if (splitTargetCode) {
                  const targetWard = newWards.find(w => w.code === splitTargetCode);
                  if (targetWard) {
                    found2LevelWard = targetWard;
                    matchedByOldUnit = true;
                  }
                }
              }
              // Nếu khách ghi tên xã/phường cũ (chưa kịp cập nhật tên mới 2025, không kèm quận/huyện cũ),
              // tra duy nhất theo old_units để quy đổi sang đơn vị 2 cấp mới.
              // Ví dụ: "Số 36 Đồng Nội 1, Đông Mỹ, Hà Nội" -> Xã Nam Phù (Đông Mỹ nay thuộc Xã Nam Phù).
              if (!found2LevelWard) {
                const compactPart = compactNameKey(part);
                const oldUnitMatches = newWards.filter(w => (w.old_units || []).some(o => {
                  const rawOld = String(o || '');
                  if (/phần còn lại/i.test(rawOld)) return false;
                  const oldCore = normTone(rawOld.replace(/^(phường|xã|thị trấn|p\.|x\.)\s+/i, '').trim());
                  return oldCore && (oldCore === cleanPartLow || (compactPart && compactNameKey(rawOld) === compactPart));
                }));
                if (oldUnitMatches.length === 1) {
                  found2LevelWard = oldUnitMatches[0];
                  matchedByOldUnit = true;
                }
              }
            }
          }

          if (found2LevelWard) {
            let assignedWard = found2LevelWard.name;
            if (!matchedByOldUnit && /^(?:phường|phuong|p\.)/i.test(part) && /^xã\s+/i.test(assignedWard)) {
              assignedWard = assignedWard.replace(/^xã\s+/i, 'Phường ');
            }
            ward = assignedWard;
            district = '';
            isTwoLevel = true;
            confidence += 45;
            currentIdx--;
          } else {
            // 1. Ưu tiên: kiểm tra xem tên có trùng với tên Quận/Huyện trong tỉnh không (vd: "Phường Thanh Xuân" tại Hà Nội -> Quận Thanh Xuân)
            const matchedDistByName = districts.find(d => {
            const dBase = normTone(d.name.replace(/^(quận|huyện|thị xã|thành phố|tp\.?|q\.)\s+/i, '').trim());
            const dAliases = (d.aliases || []).map(a => normTone(a.replace(/^(quận|huyện|thị xã|thành phố|tp\.?|q\.)\s+/i, '').trim()));
            return dBase === cleanPartLow || dAliases.includes(cleanPartLow);
          });

          if (matchedDistByName) {
            district = matchedDistByName.name;
            if (isWardPrefixed) {
              // Lưu lại tên phường cho trường hợp địa chỉ 2 cấp mới (vd: Phường Thanh Xuân)
              ward = part.trim();
            }
            confidence += 35;
            currentIdx--;
          } else {
            // 2. KIỂM TRA ĐỊA CHỈ 2 CẤP: Part có phải CHÍNH LÀ TÊN XÃ/PHƯỜNG THUỘC TỈNH KHÔNG (vd: "Xuân Phương", "chuyên mỹ", "vân từ")
            // CỰC KỲ QUAN TRỌNG: Phải kiểm tra Xã/Phường CHÍNH XÁC TRƯỚC KHI FUZZY MATCH Quận/Huyện, tránh "Xuân Phương" bị fuzzy match nhầm sang "Đan Phượng"!
            let foundWardAsPart = null;
            for (const d of districts) {
              const distWards = ADM_DB.wards[province + "|" + d.name] || ADM_DB.wards[d.name] || [];
              for (const w of distWards) {
                const wClean = normTone(w.replace(/^(phường|xã|thị trấn|p\.|x\.)\s+/i, '').trim());
                // Tránh nhầm lẫn: nếu input rõ ràng có tiền tố "phường", không map vào đơn vị cấp "xã"
                const isDbWardXa = /^xã\s/i.test(w);
                const isInputPhuong = /^phường\s/i.test(part);
                if (isInputPhuong && isDbWardXa) continue;

                if (wClean === cleanPartLow || normTone(w) === cleanPartLow) {
                  foundWardAsPart = { ward: w, district: d.name };
                  break;
                }
              }
              if (foundWardAsPart) break;
            }

            if (foundWardAsPart) {
              district = foundWardAsPart.district;
              ward = foundWardAsPart.ward;
              confidence += 40;
              currentIdx--;
            } else {
              // 3. Chỉ khi KHÔNG PHẢI Xã/Phường chính xác, mới tìm khớp gần đúng (Fuzzy match) các quận trong tỉnh
              let matchRes = { match: null, score: 0 };
              if (!isWardPrefixed) {
                const distNames = districts.map(d => d.name);
                matchRes = AddressFuzzy.findBestMatch(part, distNames, 0.7);
              }
              if (matchRes.match) {
                district = matchRes.match;
                confidence += 25;
                currentIdx--;
              } else {
                // KIỂM TRA PHÁT HIỆN DISTRICT SAI/LỖI CHÍNH TẢ:
                let isNextPartWard = false;
                if (currentIdx > 0) {
                  const nextPart = parts[currentIdx - 1];
                  const cleanNext = nextPart.replace(/^(phường|xã|thị trấn|p\.|x\.)\s+/i, '').trim();
                  
                  for (const d of districts) {
                    const distWards = ADM_DB.wards[province + "|" + d.name] || ADM_DB.wards[d.name] || [];
                    if (distWards.some(w => w.toLowerCase() === cleanNext.toLowerCase() || w.toLowerCase() === nextPart.toLowerCase())) {
                      isNextPartWard = true;
                      break;
                    }
                  }
                }

                if (isNextPartWard || /^(quận|huyện|thành phố|tp|q\.|h\.)/i.test(part)) {
                  district = part;
                  confidence += 15;
                  currentIdx--;
                }
              }
            }
          }
        }
      }
    } else if (!district && currentIdx >= 0) {
        const part = parts[currentIdx];
        if (/^(quận|huyện|thành phố|tp|q\.|h\.)/i.test(part)) {
          district = part;
          confidence += 15;
          currentIdx--;
        } else {
          // Thử tìm tên quận/huyện không có tiền tố (vd: "Gò Vấp", "Bình Thạnh")
          const cleanPart = part.replace(/^(thành phố|tp\.?)\s+/i, '').trim().toLowerCase();
          let foundDist = null;
          if (typeof ADM_DB !== 'undefined') {
            for (const provName of Object.keys(ADM_DB.districts || {})) {
              const dists = ADM_DB.districts[provName] || [];
              for (const dist of dists) {
                const dName = dist.name.toLowerCase();
                const dNameNoPrefix = dist.name.replace(/^(quận|huyện|thị xã|thành phố|tp\.?)\s+/i, '').trim().toLowerCase();
                if (dName === cleanPart || dNameNoPrefix === cleanPart) {
                  foundDist = { district: dist.name, province: provName };
                  break;
                }
              }
              if (foundDist) break;
            }
          }
          if (foundDist) {
            district = foundDist.district;
            province = foundDist.province;
            confidence += 35;
            currentIdx--;
          }
        }
      }
      
      // 4. Phân tích Xã/Phường (chỉ thực hiện nếu chưa có ward)
      if (!ward) {
        if (district && currentIdx >= 0) {
          const part = parts[currentIdx];
          const wards = ADM_DB.wards[province + "|" + district] || ADM_DB.wards[district] || [];
          const cleanPart = part.replace(/^(phường|xã|thị trấn|p\.|x\.)\s+/i, '').trim();
          
          let matchedWard = null;
          let streetRemainder = "";

          for (const w of wards) {
            const wClean = w.replace(/^(phường|xã|thị trấn|p\.|x\.)\s+/i, '').trim().toLowerCase();
            const wFull = w.toLowerCase();
            const pClean = cleanPart.toLowerCase();

            if (pClean === wClean || pClean === wFull) {
              matchedWard = w;
              break;
            } else if (pClean.endsWith(" " + wClean)) {
              matchedWard = w;
              streetRemainder = cleanPart.substring(0, cleanPart.length - wClean.length).trim();
              streetRemainder = streetRemainder.replace(/[\s,]+(?:phường|phuong|xã|xa|thị trấn|thi tran|quận|quan|huyện|huyen|thị xã|thi xa|tỉnh|tinh|thành phố|thanh pho|tp\.?|q\.?|h\.?|p\.?|tx\.?)[\s,]*$/i, '').trim();
              break;
            } else if (pClean.endsWith(" " + wFull)) {
              matchedWard = w;
              streetRemainder = cleanPart.substring(0, cleanPart.length - wFull.length).trim();
              streetRemainder = streetRemainder.replace(/[\s,]+(?:phường|phuong|xã|xa|thị trấn|thi tran|quận|quan|huyện|huyen|thị xã|thi xa|tỉnh|tinh|thành phố|thanh pho|tp\.?|q\.?|h\.?|p\.?|tx\.?)[\s,]*$/i, '').trim();
              break;
            }
            // KHÔNG dùng so khớp tiền tố (startsWith): số nhà như "27/7A..." sẽ bị nhận nhầm là "Phường 2"
            // và làm mất toàn bộ phần đường/phố.
          }

          if (!matchedWard) {
            let newAdmDb = (typeof globalThis !== 'undefined' && globalThis.NEW_ADM_DB) || (typeof NEW_ADM_DB !== 'undefined' ? NEW_ADM_DB : null);
            if (newAdmDb && newAdmDb.provinces && newAdmDb.wards) {
              const _pp = (val) => normTone(String(val || '')).replace(/^(tinh|thanh pho|tp\.?|t\.?)\s+/, '').trim();
              const matchProv = newAdmDb.provinces.find(p => _pp(p.name) === _pp(province));
              if (matchProv) {
                const newWards = newAdmDb.wards[matchProv.name] || [];
                const pCleanNorm = normTone(cleanPart);
                const foundNW = newWards.find(w => {
                  const baseW = w.name.replace(/\s*-\s*[^,]+$/, '').trim();
                  const baseWClean = normTone(baseW.replace(/^(phường|xã|thị trấn|p\.|x\.)\s+/i, '').trim());
                  return baseWClean === pCleanNorm || normTone(baseW) === pCleanNorm || normTone(w.name) === pCleanNorm;
                });
                if (foundNW) {
                  matchedWard = foundNW.name.replace(/\s*-\s*[^,]+$/, '').trim();
                }
              }
            }
          }

          if (matchedWard) {
            ward = matchedWard;
            confidence += 30;
            if (streetRemainder) {
              parts[currentIdx] = streetRemainder;
            } else {
              currentIdx--;
            }
          } else {
            // Thử tìm khớp gần đúng
            const matchRes = AddressFuzzy.findBestMatch(cleanPart, wards, 0.75);
            if (matchRes.match) {
              ward = matchRes.match;
              confidence += 25;
              currentIdx--;
            } else {
              // Cross-District Validation:
              // Khách có thể ghi nhầm Quận giáp ranh (vd: "An Khê , cẩm lệ , đà nẵng" trong khi An Khê thuộc Quận Thanh Khê)
              let crossDistrictMatch = null;
              const districtsOfProv = ADM_DB.districts[province] || [];
              const cleanPartNorm = normTone(cleanPart);
              for (const d of districtsOfProv) {
                if (d.name === district) continue;
                const dWards = ADM_DB.wards[province + "|" + d.name] || ADM_DB.wards[d.name] || [];
                for (const dw of dWards) {
                  const dwClean = normTone(dw.replace(/^(phường|xã|thị trấn|p\.|x\.)\s+/i, '').trim());
                  if (dwClean === cleanPartNorm || normTone(dw) === cleanPartNorm) {
                    crossDistrictMatch = { ward: dw, district: d.name };
                    break;
                  }
                }
                if (crossDistrictMatch) break;
              }

              if (crossDistrictMatch) {
                ward = crossDistrictMatch.ward;
                district = crossDistrictMatch.district;
                confidence += 30;
                currentIdx--;
              } else if (/^(phường|xã|thị trấn|p\.|x\.)/i.test(part)) {
                ward = part;
                confidence += 15;
                currentIdx--;
              }
            }
          }
        } else if (province && currentIdx >= 0) {
          const part = parts[currentIdx];
          const cleanPart = part.replace(/^(phường|xã|thị trấn|p\.|x\.)\s+/i, '').trim();
          
          let resolvedWard = "";
          let resolvedDist = "";
          let streetRemainder = "";
          const districtsOfProv = ADM_DB.districts[province] || [];

          for (const dist of districtsOfProv) {
            const distWards = ADM_DB.wards[province + "|" + dist.name] || ADM_DB.wards[dist.name] || [];
            for (const w of distWards) {
              const wClean = w.replace(/^(phường|xã|thị trấn|p\.|x\.)\s+/i, '').trim().toLowerCase();
              const wFull = w.toLowerCase();
              const pClean = cleanPart.toLowerCase();

              if (pClean === wClean || pClean === wFull) {
                resolvedWard = w;
                resolvedDist = dist.name;
                break;
              } else if (pClean.endsWith(" " + wClean)) {
                resolvedWard = w;
                resolvedDist = dist.name;
                streetRemainder = cleanPart.substring(0, cleanPart.length - wClean.length).trim();
                streetRemainder = streetRemainder.replace(/[\s,]+(?:phường|phuong|xã|xa|thị trấn|thi tran|quận|quan|huyện|huyen|thị xã|thi xa|tỉnh|tinh|thành phố|thanh pho|tp\.?|q\.?|h\.?|p\.?|tx\.?)[\s,]*$/i, '').trim();
                break;
              } else if (pClean.endsWith(" " + wFull)) {
                resolvedWard = w;
                resolvedDist = dist.name;
                streetRemainder = cleanPart.substring(0, cleanPart.length - wFull.length).trim();
                streetRemainder = streetRemainder.replace(/[\s,]+(?:phường|phuong|xã|xa|thị trấn|thi tran|quận|quan|huyện|huyen|thị xã|thi xa|tỉnh|tinh|thành phố|thanh pho|tp\.?|q\.?|h\.?|p\.?|tx\.?)[\s,]*$/i, '').trim();
                break;
              }
              // KHÔNG dùng startsWith để tránh nhận nhầm số nhà/đường thành tên phường/xã số.
            }
            if (resolvedWard) break;
          }
          
          if (resolvedWard) {
            ward = resolvedWard;
            if (!district) district = resolvedDist;
            confidence += 30;
            if (streetRemainder) {
              parts[currentIdx] = streetRemainder;
            } else {
              currentIdx--;
            }
          } else if (/^(phường|xã|thị trấn|p\.|x\.)/i.test(part)) {
            ward = part;
            confidence += 15;
            currentIdx--;
          }
        } else if (currentIdx >= 0) {
          const part = parts[currentIdx];
          if (/^(phường|xã|thị trấn|p\.|x\.)/i.test(part)) {
            ward = part;
            confidence += 15;
            currentIdx--;
          }
        }
      }
      
      // Fallback cho địa chỉ không có dấu phẩy hoặc dấu phẩy đặt sai vị trí hoặc địa chỉ 2 cấp mới thiếu quận/huyện
      if (!isTwoLevel && (!province || (!district && !ward))) {
        const noCommaAddress = normalizedAddress.replace(/,/g, ' ').replace(/\s+/g, ' ').trim();
        const parsedNoCommas = this.tryToSplitWithoutCommas(noCommaAddress, true);
        if (parsedNoCommas.province && (parsedNoCommas.district || parsedNoCommas.ward)) {
          province = parsedNoCommas.province;
          district = parsedNoCommas.district;
          ward = parsedNoCommas.ward;
          
          // Giữ nguyên các dấu phẩy gốc trong phần số nhà / tên đường nếu có
          let recoveredStreet = parsedNoCommas.street;
          if (normalizedAddress.includes(',')) {
            let tailClean = normalizedAddress;
            const provShort = province.replace(/^(tỉnh|thành phố|tp\.?)\s+/i, '').trim();
            const distShort = (district || '').replace(/^(quận|huyện|thị xã|thành phố|tp\.?)\s+/i, '').trim();
            const wardShort = (ward || '').replace(/^(phường|xã|thị trấn|p\.|x\.)\s+/i, '').trim();
            const escapedParts = [province, provShort, district, distShort, ward, wardShort, 'hcm', 'hn', 'dn', 'bd', 'vt', 'ct', 'btan', 'bthanh', 'bchanh', 'tbinh', 'tphu', 'tduc']
              .filter(Boolean)
              .map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
            const tailRegex = new RegExp(`[\\s,]+(?:${escapedParts.join('|')})[\\s,]*$`, 'gi');
            for (let k = 0; k < 5; k++) {
              tailClean = tailClean.replace(tailRegex, '').trim();
            }
            if (tailClean && tailClean.length >= 3) {
              recoveredStreet = tailClean;
            }
          }
          street = recoveredStreet;
          
          confidence = 10;
          if (province) confidence += 30;
          if (district) confidence += 30;
          if (ward) confidence += 30;
          
          currentIdx = -1; // Bỏ qua phần streetParts bên dưới
        }
      }
      
      // 5. Phần còn lại ở phía bên trái là Số nhà/Đường
      if (currentIdx >= 0) {
        const streetParts = [];
        for (let i = 0; i <= currentIdx; i++) {
          streetParts.push(parts[i]);
        }
        street = streetParts.join(', ').trim();
        street = street.replace(/[\s,]+(?:phường|phuong|xã|xa|thị trấn|thi tran|quận|quan|huyện|huyen|thị xã|thi xa|tỉnh|tinh|thành phố|thanh pho|tp\.?|q\.?|h\.?|p\.?|tx\.?)[\s,]*$/i, '').trim();
      }
      
      if (street) {
        confidence += 10;
      }

      // Hàm chuẩn hóa viết hoa chữ cái đầu cho các từ trong địa phương
      const capitalizeAddressLevel = (str) => {
        if (!str) return "";
        let s = str.trim();
        return s.split(/\s+/).map(word => {
          if (!word) return "";
          if (/^[0-9]+$/.test(word)) return word;
          if (/^(?:[a-z]{1,2}\d+|\d+[a-z]?)(?:\/(?:[a-z]?\d+[a-z]?))+$/i.test(word)) {
            return word.toUpperCase();
          }
          return word.charAt(0).toUpperCase() + word.slice(1);
        }).join(' ');
      };

      // Chuẩn hóa viết hoa cho District & Province
      let formattedDistrict = district ? capitalizeAddressLevel(district) : "";
      if (formattedDistrict) {
        formattedDistrict = formattedDistrict
          .replace(/^Thành Phố(?:\s+|$)/i, "Thành phố ")
          .replace(/^Thị Xã(?:\s+|$)/i, "Thị xã ")
          .replace(/^Thị Trấn(?:\s+|$)/i, "Thị trấn ")
          .trim();
      }

      let formattedProvince = province ? capitalizeAddressLevel(province) : "";
      if (formattedProvince) {
        formattedProvince = formattedProvince
          .replace(/^Thành Phố(?:\s+|$)/i, "Thành phố ")
          .trim();
      }

      // Chuẩn hóa viết hoa cho Ward
      let formattedWard = ward ? capitalizeAddressLevel(ward) : "";
      if (formattedWard) {
        formattedWard = formattedWard.replace(/^Thị Trấn\b/i, "Thị trấn");
        if (!formattedWard.startsWith('Phường') && !formattedWard.startsWith('Xã') && !formattedWard.startsWith('Thị trấn')) {
          if (/^[0-9]+$/.test(formattedWard) || (formattedDistrict && formattedDistrict.startsWith('Quận'))) {
            formattedWard = 'Phường ' + formattedWard;
          }
        }
      }
      
      const parsedResult = {
        street: capitalizeAddressLevel(street),
        ward: formattedWard,
        district: formattedDistrict,
        province: formattedProvince,
        confidence: Math.min(confidence, 100),
        isTwoLevel: Boolean(isTwoLevel || (!formattedDistrict && formattedWard && formattedProvince))
      };

      if (typeof AddressSanitizer !== 'undefined' && typeof AddressSanitizer.cleanObject === 'function') {
        const cleaned = AddressSanitizer.cleanObject(parsedResult);
        return {
          ...cleaned,
          confidence: parsedResult.confidence,
          isTwoLevel: parsedResult.isTwoLevel
        };
      }

      return parsedResult;
    }
  };

  globalThis.AddressParser = AddressParser;
})();
