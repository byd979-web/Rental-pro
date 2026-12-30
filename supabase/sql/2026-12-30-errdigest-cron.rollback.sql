select cron.alter_job((select jobid from cron.job where jobname = 'rp-errdigest'), schedule := '6 4 * * *');
