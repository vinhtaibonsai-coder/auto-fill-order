-- =========================================================================
-- v133_realtime_notifications_and_order_status.sql
-- Uu tien 5: Dong bo trang thai don hang & thong bao real-time.
--   1. Bao dam day du cot cho bang notifications (message, content, is_read...).
--   2. Bat Supabase Realtime cho bang notifications.
--   3. Cho phep thanh vien shop danh dau da doc thong bao cua shop.
--   4. RPC mark_all_notifications_read(p_shop_id) de danh dau tat ca da doc.
-- =========================================================================

-- 1. Bao dam cac cot can thiet (an toan khi chay lai nhieu lan)
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS message TEXT;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS content TEXT;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS type TEXT DEFAULT 'general';
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS level TEXT DEFAULT 'INFO';
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS target TEXT;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS shop_id UUID;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS user_id UUID;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS is_read BOOLEAN DEFAULT false;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS is_global BOOLEAN DEFAULT false;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();

-- Dong bo message <-> content de client cu/moi deu doc duoc
UPDATE public.notifications
SET message = content
WHERE (message IS NULL OR btrim(message) = '') AND content IS NOT NULL;

UPDATE public.notifications
SET content = message
WHERE (content IS NULL OR btrim(content) = '') AND message IS NOT NULL;

-- 2. Bat Realtime cho bang notifications (bo qua neu da co trong publication)
ALTER TABLE public.notifications REPLICA IDENTITY FULL;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime')
     AND NOT EXISTS (
       SELECT 1 FROM pg_publication_tables
       WHERE pubname = 'supabase_realtime'
         AND schemaname = 'public'
         AND tablename = 'notifications'
     ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
  END IF;
END $$;

-- 3. RLS: thanh vien shop duoc cap nhat trang thai da doc voi thong bao thuoc shop minh
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members can mark shop notifications read" ON public.notifications;
CREATE POLICY "Members can mark shop notifications read" ON public.notifications
  FOR UPDATE TO authenticated
  USING (
    is_global = true OR
    shop_id IN (
      SELECT shop_id FROM public.shop_members
      WHERE user_id = auth.uid() AND removed_at IS NULL
    )
  )
  WITH CHECK (
    is_global = true OR
    shop_id IN (
      SELECT shop_id FROM public.shop_members
      WHERE user_id = auth.uid() AND removed_at IS NULL
    )
  );

-- 4. RPC: danh dau tat ca thong bao cua shop la da doc
CREATE OR REPLACE FUNCTION public.mark_all_notifications_read(p_shop_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_updated INTEGER := 0;
BEGIN
  UPDATE public.notifications
  SET is_read = true
  WHERE COALESCE(is_read, false) = false
    AND (shop_id = p_shop_id OR is_global = true);

  GET DIAGNOSTICS v_updated = ROW_COUNT;

  RETURN jsonb_build_object('success', true, 'updated', v_updated);
END;
$$;

GRANT EXECUTE ON FUNCTION public.mark_all_notifications_read(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.mark_all_notifications_read(UUID) TO service_role;

COMMENT ON FUNCTION public.mark_all_notifications_read(UUID) IS 'Danh dau tat ca thong bao cua shop (va thong bao global) la da doc.';
