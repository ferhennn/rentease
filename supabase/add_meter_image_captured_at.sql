-- ============================================================
-- Adds a user-editable "date the photo was taken" to meter_images.
-- Run once in Supabase SQL Editor on an already-provisioned project.
-- ============================================================

alter table meter_images add column if not exists captured_at date;
