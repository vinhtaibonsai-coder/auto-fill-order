import './order-status.js';

const OrderStatus = globalThis.OrderStatus || (typeof window !== 'undefined' ? window.OrderStatus : null);

export { OrderStatus };
