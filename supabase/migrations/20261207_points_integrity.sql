-- PRATAMA SPACE: integritas poin & level (Supabase = sumber data utama)
-- Jalankan di Supabase Dashboard -> SQL Editor. Aman dijalankan berulang.
-- Urutan: bagian 0 (diagnostik, hanya membaca) -> bagian 1-4 (struktur & keamanan) -> bagian 5 (satu akun japanrendi25).
-- TIDAK ada perubahan massal: tidak ada reset, tidak ada UPDATE ke banyak baris.

-- =====================================================================
-- 0) DIAGNOSTIK (hanya SELECT) — jalankan dulu dan cek hasilnya
-- =====================================================================
-- select id, username, display_name, points, level, created_at from public.profiles order by points desc, created_at;
-- select p.id, p.username, p.display_name, u.email from public.profiles p join auth.users u on u.id = p.id where lower(p.username) = 'japanrendi25';

-- =====================================================================
-- 1) Aturan level di SATU tempat (harus sama dengan LEVELS di app-shell.js, ranking.js, flashcards.js, kanji-learning.js)
--    Pemula 0 | Penjelajah 100 | Pembelajar 250 | Menengah 500 | Mahir 800 | Master 1200 (maksimal)
-- =====================================================================
create or replace function public.level_for_points(p integer)
returns text language sql immutable
as $$
  select case
    when coalesce(p, 0) >= 1200 then 'Master'
    when p >= 800 then 'Mahir'
    when p >= 500 then 'Menengah'
    when p >= 250 then 'Pembelajar'
    when p >= 100 then 'Penjelajah'
    else 'Pemula'
  end
$$;

-- Level selalu diturunkan dari poin pada baris yang sedang ditulis (tidak menyentuh baris lain).
create or replace function public.profiles_sync_level()
returns trigger language plpgsql
as $$
begin
  new.level := public.level_for_points(new.points);
  return new;
end;
$$;
drop trigger if exists profiles_sync_level_trg on public.profiles;
create trigger profiles_sync_level_trg
  before insert or update of points on public.profiles
  for each row execute function public.profiles_sync_level();

-- =====================================================================
-- 2) Member TIDAK boleh menulis points/level langsung (sebelumnya policy "Users update own profile" mengizinkan semua kolom).
--    Hak tulis dibatasi per kolom; RLS tetap memastikan hanya baris milik sendiri (auth.uid() = id).
-- =====================================================================
revoke insert, update on public.profiles from authenticated;
grant insert (id, username, display_name, avatar_url, bio) on public.profiles to authenticated;
grant update (username, display_name, avatar_url, bio, updated_at) on public.profiles to authenticated;

-- =====================================================================
-- 3) Penambahan poin lewat fungsi: selalu untuk akun yang sedang login (auth.uid()), hanya menambah, dibatasi per panggilan.
--    Mengembalikan poin terbaru dari database.
-- =====================================================================
create or replace function public.add_points(p_amount integer)
returns integer
language plpgsql security definer set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_points integer;
begin
  if v_uid is null then
    raise exception 'Harus login' using errcode = '28000';
  end if;
  if p_amount is null or p_amount < 1 or p_amount > 500 then
    raise exception 'Jumlah poin tidak valid (1-500)' using errcode = '22023';
  end if;
  update public.profiles
     set points = points + p_amount, updated_at = now()
   where id = v_uid
   returning points into v_points;
  if v_points is null then
    raise exception 'Profil tidak ditemukan' using errcode = 'P0002';
  end if;
  return v_points;
end;
$$;
revoke all on function public.add_points(integer) from public, anon;
grant execute on function public.add_points(integer) to authenticated;

-- =====================================================================
-- 4) Realtime: pastikan tabel profiles ada di publikasi supaya beranda/peringkat ikut berubah saat database berubah.
-- =====================================================================
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'profiles'
  ) then
    alter publication supabase_realtime add table public.profiles;
  end if;
end $$;

-- =====================================================================
-- 5) Akun khusus: japanrendi25 (Rendi Pratama) -> 50.000 poin, level Master.
--    Tepat SATU baris, dicari lewat username lalu dikunci dengan ID akun (uuid). Gagal bila bukan tepat satu kecocokan.
--    Level 'Master' terisi otomatis oleh trigger di atas karena 50.000 >= 1200.
-- =====================================================================
do $$
declare
  v_id uuid;
  v_count integer;
begin
  select count(*) into v_count from public.profiles
   where lower(username) = 'japanrendi25' and display_name = 'Rendi Pratama';
  if v_count <> 1 then
    raise exception 'Dibatalkan: ditemukan % profil japanrendi25 / Rendi Pratama (harus tepat 1). Jalankan diagnostik bagian 0.', v_count;
  end if;
  select id into v_id from public.profiles
   where lower(username) = 'japanrendi25' and display_name = 'Rendi Pratama';

  update public.profiles
     set points = 50000, updated_at = now()
   where id = v_id;
  raise notice 'Diperbarui: akun % -> 50000 poin, level Master.', v_id;
end $$;

-- Verifikasi (hanya membaca): harus tepat satu baris Master di 50000 untuk akun ini.
-- select id, username, display_name, points, level from public.profiles where lower(username) = 'japanrendi25';
