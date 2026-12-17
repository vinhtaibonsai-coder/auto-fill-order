(() => {
  'use strict';

  const VIETTELPOST_SELECTORS = {
    phoneLabels: [/Số điện thoại/i, /SĐT/i, /Điện thoại nhận/i, /Phone/i],
    phoneFallbacks: [
      '#phoneNo',
      'input[formcontrolname="phoneNo"]',
      '#receiverPhone',
      'input[name*="receiverPhone" i]',
      'input[name*="phone" i]',
      'input[placeholder*="Số điện thoại" i]',
      'input[placeholder*="SĐT" i]',
      'input[type="tel"]'
    ],
    nameLabels: [/Tên người nhận/i, /Họ tên/i, /Họ và tên/i, /Người nhận/i],
    nameFallbacks: [
      '#fullName',
      'input[formcontrolname="fullName"]',
      '#receiverName',
      'input[name*="receiverName" i]',
      'input[name*="name" i]',
      'input[placeholder*="Họ tên người nhận" i]',
      'input[placeholder*="Tên người nhận" i]',
      'input[placeholder*="Họ và tên" i]'
    ],
    addressLabels: [/Địa chỉ chi tiết/i, /Địa chỉ nhận/i, /Số nhà/i, /Đường\/Phố/i],
    addressFallbacks: [
      '#autoAddress',
      'input[formcontrolname="autoAddress"]',
      '#receiverAddress',
      'input[name*="receiverAddress" i]',
      'input[placeholder*="Địa chỉ chi tiết" i]',
      'input[placeholder*="Số nhà, tên đường" i]',
      'input[placeholder*="Địa chỉ" i]',
      'textarea[placeholder*="Địa chỉ" i]'
    ],
    codLabels: [/Tiền thu hộ/i, /COD/i, /Thu hộ/i],
    codInputFallbacks: [
      '#cod',
      'input[formcontrolname="cod"]',
      '#collectionMoney',
      'input[name*="cod" i]',
      'input[name*="collection" i]',
      'input[placeholder*="Thu hộ" i]',
      'input[placeholder*="COD" i]'
    ],
    goodsNameFallbacks: [
      '#productName',
      'input[formcontrolname="PRODUCT_NAME"]',
      '#orderName',
      'input[name*="orderName" i]',
      'input[name*="productName" i]',
      'input[placeholder*="Tên hàng hóa" i]',
      'input[placeholder*="Tên sản phẩm" i]'
    ],
    weightLabels: [/Trọng lượng/i, /Khối lượng/i],
    weightFallbacks: [
      '#productWeight',
      'input[formcontrolname="PRODUCT_WEIGHT"]',
      'input[formcontrolname="productWeight"]',
      'input[formcontrolname="weight"]',
      '#weight',
      'input[name*="productWeight" i]',
      'input[name*="weight" i]',
      'input[placeholder*="Nhập trọng lượng" i]',
      'input[placeholder*="Nhập khối lượng" i]',
      'input[placeholder*="Trọng lượng" i]',
      'input[placeholder*="Khối lượng" i]'
    ],
    noteFallbacks: [
      '#otherYeuCauGiao',
      'textarea[formcontrolname="otherYeuCauGiao"]',
      '#note',
      'textarea[name*="note" i]',
      'textarea[placeholder*="Ghi chú" i]',
      'input[placeholder*="Ghi chú" i]'
    ],
    orderNoLabels: [/Mã đơn hàng/i],
    orderNoFallbacks: [
      '#orderNo',
      'input[formcontrolname="orderNo"]',
      'input[formcontrolname="orderReference"]',
      'input[formcontrolname="ORDER_REFERENCE"]',
      'input[placeholder*="Nhập mã đơn hàng tự tạo" i]',
      'input[placeholder*="mã đơn hàng tự tạo" i]',
      'input[placeholder*="Nhập mã đơn hàng" i]'
    ],
    accountSelectors: [
      '.vtp-header-username-text .bold',
      '.vtp-header-user-name .bold',
      '.user-profile .name',
      '.header-user-name',
      '.user-info__name',
      'header .user-name'
    ],
    getAccountName() {
      try {
        if (typeof document === 'undefined') return '';
        for (const sel of VIETTELPOST_SELECTORS.accountSelectors) {
          const el = document.querySelector(sel);
          if (el && el.innerText && el.innerText.trim()) {
            return el.innerText.trim();
          }
        }
      } catch (_) {}
      return '';
    }
  };

  globalThis.VIETTELPOST_SELECTORS = VIETTELPOST_SELECTORS;
})();
