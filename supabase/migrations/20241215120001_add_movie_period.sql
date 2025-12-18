-- Add columns for movie screening period and logical deletion
alter table movies add column start_date date;
alter table movies add column end_date date;
alter table movies add column is_deleted boolean default false;

-- Policy to hide deleted movies from public (if using RLS)
-- (Existing policies might need adjustment, but for now app-level filter is planned)
