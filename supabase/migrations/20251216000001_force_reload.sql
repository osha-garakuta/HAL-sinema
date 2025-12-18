-- Force PostgREST schema cache reload
NOTIFY pgrst, 'reload schema';

-- Dummy update to trigger DDL event watcher just in case
COMMENT ON TABLE movies IS 'Movies table (Cache Refreshed)';
