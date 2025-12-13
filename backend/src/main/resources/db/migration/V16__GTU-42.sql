-- Migration: convert t_reports.reason from enum to varchar(20) and rename status->is_active boolean
-- This migration makes reason a VARCHAR(20) and status a boolean column named is_active.

-- Drop old index on status if exists
DROP INDEX IF EXISTS idx_reports_status;

-- Convert reason (enum) to varchar(20) if it currently uses a named enum type
-- Using cast to text then to varchar(20)
ALTER TABLE public.t_reports
    ALTER COLUMN reason TYPE varchar(20) USING reason::text;

-- Convert status (text/varchar) values to boolean and rename column to is_active
-- If the status column exists, change its type
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 't_reports' AND column_name = 'status'
    ) THEN
        -- Drop any default that prevents automatic cast
        ALTER TABLE public.t_reports ALTER COLUMN status DROP DEFAULT;

        ALTER TABLE public.t_reports
            ALTER COLUMN status TYPE boolean USING (
                CASE
                    WHEN status IS NULL THEN NULL
                    WHEN lower(trim(status)) IN ('true','t','1','yes','open','pending') THEN true
                    ELSE false
                END
            );

        ALTER TABLE public.t_reports RENAME COLUMN status TO is_active;

        ALTER TABLE public.t_reports ALTER COLUMN is_active SET DEFAULT true;
    END IF;
END$$ LANGUAGE plpgsql;

-- Create index on new boolean column
CREATE INDEX IF NOT EXISTS idx_reports_is_active ON public.t_reports USING btree (is_active);
