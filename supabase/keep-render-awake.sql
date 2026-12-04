-- Render backend'ini uyanık tutan zamanlanmış görev (Supabase pg_cron + pg_net).
-- Supabase SQL Editor'da bir kez çalıştırman yeterli. Her 10 dakikada bir
-- Render'daki /healthz adresine istek atar; Render 15 dk istek almazsa uyuduğu için
-- böylece hiç uyumaz. GitHub Actions zamanlayıcısından çok daha düzenli çalışır.

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Aynı isimde eski bir görev varsa önce kaldır (tekrar çalıştırmak güvenli olsun)
select cron.unschedule(jobid) from cron.job where jobname = 'keep-render-awake';

select cron.schedule(
  'keep-render-awake',
  '*/10 * * * *',
  $$ select net.http_get(
       url := 'https://travel-blog-wfkm.onrender.com/healthz',
       timeout_milliseconds := 60000
     ); $$
);

-- Kontrol için:
--   select * from cron.job;                                         -- görev listesi
--   select status, start_time from cron.job_run_details order by start_time desc limit 5;
-- Kapatmak için:
--   select cron.unschedule('keep-render-awake');
