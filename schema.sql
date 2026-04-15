-- ══════════════════════════════════════════════════════
-- 訂單取貨日修改系統 — 資料庫設計
-- 單位：數位賦能室 | 人員：徐健智 | 日期：2026-04-15
-- ══════════════════════════════════════════════════════

-- ──────────────────────────────────────────
-- 資料表：pickup_date_change_log
-- 說明：記錄每次取貨日修改的操作紀錄
-- ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pickup_date_change_log (
    id                  BIGINT          NOT NULL AUTO_INCREMENT     COMMENT '流水號，主鍵',

    -- [EXTERNAL] 來源系統：預購系統 PREM123 訂單查詢
    order_id            VARCHAR(50)     NOT NULL                    COMMENT '訂單編號（來自 PREM123）',

    -- [EXTERNAL] 來源系統：預購系統 PREM123 訂單查詢
    original_pickup_date DATE           NOT NULL                    COMMENT '修改前原取貨日（來自 PREM123）',

    -- [INTERNAL] 使用者於本系統自行維護
    new_pickup_date     DATE            NOT NULL                    COMMENT '修改後新取貨日（管理員輸入）',

    -- [COMPUTED] 公式：new_pickup_date - original_pickup_date（天數差異，正數代表延後）
    date_diff_days      SMALLINT        GENERATED ALWAYS AS (
                            DATEDIFF(new_pickup_date, original_pickup_date)
                        ) STORED                                    COMMENT '日期差異天數（自動計算）',

    -- [INTERNAL] 使用者於本系統自行維護
    updated_by          VARCHAR(50)     NOT NULL                    COMMENT '操作人員帳號（登入者）',

    -- [COMPUTED] 公式：系統寫入時間，DEFAULT CURRENT_TIMESTAMP
    updated_at          DATETIME        NOT NULL
                            DEFAULT CURRENT_TIMESTAMP               COMMENT '修改時間戳記（系統自動）',

    -- [INTERNAL] 使用者於本系統自行維護
    remark              VARCHAR(255)    NULL                        COMMENT '備註說明（選填）',

    PRIMARY KEY (id),
    INDEX idx_order_id      (order_id),
    INDEX idx_updated_at    (updated_at),
    INDEX idx_new_pickup    (new_pickup_date)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='訂單取貨日修改紀錄表';


-- ──────────────────────────────────────────
-- 測試資料（INSERT）
-- 說明：提供開發環境快速驗證，上線前可清除
-- ──────────────────────────────────────────
INSERT INTO pickup_date_change_log
    (order_id, original_pickup_date, new_pickup_date, updated_by, remark)
VALUES
    ('ORD-20240415-001', '2026-04-18', '2026-04-25', 'admin01', '客戶來電要求延後'),
    ('ORD-20240415-002', '2026-04-16', '2026-04-20', 'admin01', NULL),
    ('ORD-20240415-003', '2026-04-20', '2026-04-22', 'admin02', '門市暫時關閉調整'),
    ('ORD-20240415-004', '2026-04-22', '2026-04-28', 'admin01', NULL),
    ('ORD-20240415-005', '2026-04-17', '2026-04-19', 'admin03', '客戶要求提早');


-- ──────────────────────────────────────────
-- 查詢驗證語法（開發測試用）
-- ──────────────────────────────────────────

-- 查看所有修改紀錄（含自動計算的天數差異）
SELECT
    order_id,
    original_pickup_date,
    new_pickup_date,
    date_diff_days,
    updated_by,
    updated_at,
    remark
FROM pickup_date_change_log
ORDER BY updated_at DESC;

-- 查詢特定訂單的修改歷程
-- SELECT * FROM pickup_date_change_log WHERE order_id = 'ORD-20240415-001';
