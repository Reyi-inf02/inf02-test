// 單位：數位賦能室 | 人員：徐健智
// 功能：訂單取貨日修改 — 核心業務邏輯模組
// 來源系統：預購系統 PREM123 訂單查詢
// 建立日期：2026-04-15

// ─────────────────────────────────────────
// 常數設定
// ─────────────────────────────────────────
const CONFIG = {
  DAYS_BEFORE_LIMIT: 3,       // 取貨日前 N 天不得修改
  ORDER_STATUS_PENDING: '待取貨',
};

// ─────────────────────────────────────────
// 日期工具函式
// ─────────────────────────────────────────

/**
 * 取得今日日期（時間歸零）
 * @returns {Date}
 */
function getToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * 日期加減天數
 * @param {Date} date
 * @param {number} days - 正數為加，負數為減
 * @returns {Date}
 */
function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * 格式化日期為 YYYY-MM-DD
 * @param {Date} date
 * @returns {string}
 */
function formatDate(date) {
  return date.toISOString().split('T')[0];
}

// ─────────────────────────────────────────
// 業務驗證邏輯
// ─────────────────────────────────────────

/**
 * 驗證新取貨日是否合法
 * 規則一：新日期必須為未來日期（不得為今天或過去）
 * 規則二：目前時間必須在原取貨日前 N 天之前
 *
 * @param {string} newDateStr      - 新取貨日 (YYYY-MM-DD)
 * @param {string} originalDateStr - 原取貨日 (YYYY-MM-DD)
 * @returns {{ valid: boolean, errorCode: string|null, message: string|null }}
 *
 * 驗收案例：
 *   原取貨日 2026-04-20，今日 2026-04-16，新日 2026-04-25 → valid: true
 *   原取貨日 2026-04-20，今日 2026-04-16，新日 2026-04-15 → errorCode: 'ERR_PAST_DATE'
 *   原取貨日 2026-04-20，今日 2026-04-18，新日 2026-04-25 → errorCode: 'ERR_TOO_LATE'
 */
function validatePickupDateChange(newDateStr, originalDateStr) {
  const today = getToday();
  const newDate = new Date(newDateStr);
  newDate.setHours(0, 0, 0, 0);
  const originalDate = new Date(originalDateStr);
  originalDate.setHours(0, 0, 0, 0);

  // 規則一：新日期不可為今天或過去
  if (newDate <= today) {
    return {
      valid: false,
      errorCode: 'ERR_PAST_DATE',
      message: '新日期不可為今天或過去日期，請重新選擇。',
    };
  }

  // 規則二：目前必須在原取貨日 N 天前
  const deadline = addDays(originalDate, -CONFIG.DAYS_BEFORE_LIMIT);
  deadline.setHours(0, 0, 0, 0);
  if (today >= deadline) {
    return {
      valid: false,
      errorCode: 'ERR_TOO_LATE',
      message: `距原取貨日不足 ${CONFIG.DAYS_BEFORE_LIMIT} 天，無法修改。`,
    };
  }

  return { valid: true, errorCode: null, message: null };
}

/**
 * 判斷訂單是否允許修改取貨日
 * @param {string} originalDateStr - 原取貨日 (YYYY-MM-DD)
 * @returns {boolean}
 */
function isOrderEditable(originalDateStr) {
  const today = getToday();
  const originalDate = new Date(originalDateStr);
  originalDate.setHours(0, 0, 0, 0);
  const deadline = addDays(originalDate, -CONFIG.DAYS_BEFORE_LIMIT);
  deadline.setHours(0, 0, 0, 0);
  return today < deadline;
}

// ─────────────────────────────────────────
// 訂單搜尋邏輯
// ─────────────────────────────────────────

/**
 * 過濾訂單列表
 * @param {Array}  orders       - 完整訂單陣列
 * @param {object} filters      - { orderId, dateFrom, dateTo }
 * @returns {Array}
 */
function filterOrders(orders, filters = {}) {
  const { orderId = '', dateFrom = '', dateTo = '' } = filters;
  return orders.filter((o) => {
    if (orderId && !o.id.toLowerCase().includes(orderId.toLowerCase())) return false;
    if (dateFrom && o.pickupDate < dateFrom) return false;
    if (dateTo && o.pickupDate > dateTo) return false;
    return true;
  });
}

// ─────────────────────────────────────────
// API 串接區塊（IT 工程師請實作）
// ─────────────────────────────────────────

/**
 * TODO: IT 工程師請在此串接後端 API 邏輯
 * 取得待取貨訂單列表
 * 來源：預購系統 PREM123 訂單查詢
 *
 * @param {object} params - { orderId, dateFrom, dateTo }
 * @returns {Promise<Array>} 訂單陣列
 */
async function fetchPendingOrders(params = {}) {
  // TODO: IT 工程師請在此串接後端 API 邏輯
  // 範例：
  // const res = await fetch('/api/prem123/orders?status=待取貨&' + new URLSearchParams(params));
  // return res.json();

  // ── 以下為 Mock Data，上線前請移除 ──
  const today = getToday();
  const mock = [
    { id: 'ORD-20240415-001', customerName: '王小明', productName: '精品咖啡禮盒', pickupDate: formatDate(addDays(today, 3)), status: '待取貨' },
    { id: 'ORD-20240415-002', customerName: '李美玲', productName: '有機茶葉組合', pickupDate: formatDate(addDays(today, 1)), status: '待取貨' },
    { id: 'ORD-20240415-003', customerName: '張大偉', productName: '手工餅乾禮盒', pickupDate: formatDate(addDays(today, 5)), status: '待取貨' },
    { id: 'ORD-20240415-004', customerName: '陳雅惠', productName: '進口巧克力組', pickupDate: formatDate(addDays(today, 7)), status: '待取貨' },
    { id: 'ORD-20240415-005', customerName: '林志豪', productName: '養生堅果禮包', pickupDate: formatDate(addDays(today, 2)), status: '待取貨' },
  ];
  return filterOrders(mock, params);
}

/**
 * TODO: IT 工程師請在此串接後端 API 邏輯
 * 更新訂單取貨日
 * 來源：預購系統 PREM123 訂單查詢
 *
 * @param {string} orderId      - 訂單編號
 * @param {string} newPickupDate - 新取貨日 (YYYY-MM-DD)
 * @returns {Promise<{ success: boolean, message: string }>}
 */
async function updatePickupDate(orderId, newPickupDate) {
  // TODO: IT 工程師請在此串接後端 API 邏輯
  // 範例：
  // const res = await fetch(`/api/prem123/orders/${orderId}/pickup-date`, {
  //   method: 'PATCH',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ pickupDate: newPickupDate }),
  // });
  // return res.json();

  console.log(`[Mock] 更新訂單 ${orderId} 取貨日為 ${newPickupDate}`);
  return { success: true, message: '取貨日已成功更新。' };
}

// ─────────────────────────────────────────
// 模組匯出（Node.js / ES Module 環境）
// ─────────────────────────────────────────
if (typeof module !== 'undefined') {
  module.exports = {
    CONFIG,
    getToday,
    addDays,
    formatDate,
    validatePickupDateChange,
    isOrderEditable,
    filterOrders,
    fetchPendingOrders,
    updatePickupDate,
  };
}
