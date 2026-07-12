-- Enable the pg_cron extension
create extension if not exists pg_cron;

-- Create the cron job to run every hour
-- It deletes spills where self_destruct is true and created_at is older than 24 hours
select cron.schedule(
  'delete-self-destructing-spills',
  '0 * * * *', -- Every hour at minute 0
  $$
    delete from public.spills
    where self_destruct = true
      and created_at < now() - interval '24 hours';
  $$
);
