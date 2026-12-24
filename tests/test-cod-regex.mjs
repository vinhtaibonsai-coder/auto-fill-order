import fs from 'node:fs';
import vm from 'node:vm';

const code = fs.readFileSync('src/application/order-parser/parser.js', 'utf8');
const s = { globalThis: null, console };
s.globalThis = s;
vm.runInNewContext(code, s);

// Patch extractCODFromLine
s.OrderProcessor.extractCODFromLine = function(line) {
  const raw = String(line || '').trim();
  if (!raw) return { found: false, amount: 0 };

  const codPrefixSource = '(?:(?:(?:tổng\\s*(?:tiền|cộng|thu)?|tong\\s*(?:tien|cong|thu)?)\\s*)?(?:cod|thu\\s*hộ|thu\\s*ho|tiền\\s*cod|tien\\s*cod|tiền\\s*thu\\s*hộ|tien\\s*thu\\s*ho|tiền\\s*thu|tien\\s*thu|tiền|tien)\\s*(?:tổng\\s*(?:cộng)?|tong\\s*(?:cong)?|là|la|hết|het)?|(?<!\\p{L})(?:tổng\\s*(?:tiền|cộng|thu)?|tong\\s*(?:tien|cong|thu)?))';
  const zeroRegex = new RegExp(`^(?:${codPrefixSource}\\s*[:\\-\\s]*)?0\\s*(?:k|đ|d|vnd|đồng|dong|d|đ|[^\d\\s])?$`, 'iu');
  if (zeroRegex.test(raw)) {
    return { found: true, amount: 0, explicitZero: true };
  }

  const codValueSource = '([0-9][0-9.,\\s]*(?:triệu|trieu|tr)[0-9.,\\s]*(?:k|nghìn|ngàn|ngan|đ|d|vnd|đồng|dong)?|[0-9][0-9.,\\s]*(?:k|nghìn|ngàn|ngan|đ|d|vnd|đồng|dong)|[0-9][0-9.,\\s]*[a-zA-Z]+|[0-9][0-9.,]*)';
  const match = raw.match(new RegExp(`${codPrefixSource}\\s*[:\\-\\s]*${codValueSource}`, 'iu'));
  if (match && match[1]) {
    const amount = s.OrderProcessor.parseCOD(match[1]) || 0;
    return { found: true, amount, explicitZero: amount === 0 };
  }

  const standaloneMatch = raw.match(/^([0-9][0-9.,\s]*(?:triệu|trieu|tr)[0-9.,\s]*(?:k|nghìn|ngàn|ngan|đ|d|vnd|đồng|dong)?|[0-9][0-9.,\s]*(?:k|nghìn|ngàn|ngan|đ|d|vnd|đồng|dong)|[0-9][0-9.,\s]*(?:đ|d|vnd|đồng|dong))\s*$/iu);
  if (standaloneMatch && standaloneMatch[1]) {
    const amount = s.OrderProcessor.parseCOD(standaloneMatch[1]) || 0;
    return { found: true, amount, explicitZero: amount === 0 };
  }

  const currencyMatch = raw.match(/\b([0-9]{1,3}(?:\.[0-9]{3})+|[0-9]+)\s*(?:đ|d|vnd|đồng|dong)(?!\p{L})/iu);
  if (currencyMatch && currencyMatch[1]) {
    const amount = s.OrderProcessor.parseCOD(currencyMatch[1]) || 0;
    if (amount > 0) {
      return { found: true, amount, explicitZero: false };
    }
  }

  return { found: false, amount: 0 };
};

const raw = [
  'Trần Long',
  '08888.66.993',
  'Cty Thảo Long',
  'Đường N2 Cụm CN, An Xá, Lộc An, Tp. Nam Định',
  'kim phong ( acc nhựt lũa )',
  'e135.143',
  'cod tổng 1tr'
].join('\n');

const res = s.OrderProcessor.parse(raw);
console.log('Result for Image 1:');
console.log('Name:', res.name);
console.log('COD amount:', res.codAmount);
console.log('COD found:', res.codFound);
console.log('Signals:', res.confidence.signals);
console.log('Warnings:', res.confidence.warnings);
