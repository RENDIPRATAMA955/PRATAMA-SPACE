# Setup Supabase Guestbook — PUSATKITA

## 1. Create the Supabase project
Create a project at https://supabase.com/dashboard.

## 2. Create the table and security policies
Open **SQL Editor**, paste the complete contents of `supabase-schema.sql`, and run it.

## 3. Add the public project credentials
Open **Project Settings → API** (or the Connect dialog) and copy the Project URL and the **anon / publishable** key. Put them in `supabase-config.js`:
- `url`: your Project URL (format: https://YOUR-PROJECT.supabase.co)
- `anonKey`: your anon / publishable key

The anon key is intended for browser use when Row Level Security is enabled. Never use the `service_role` or secret key in this website or commit it to GitHub.

## 4. Moderate guestbook messages
New submissions are stored with `is_approved = false` and are not visible publicly. In Supabase **Table Editor → guestbook_entries**, review a row and change `is_approved` to `true` to publish it. Set it back to `false` to hide it.

## Security notes
- Row Level Security allows public reads only for approved messages.
- Anonymous visitors can insert pending messages only; they cannot approve messages.
- Names and messages have database-enforced length limits.
- For a production launch with meaningful abuse resistance, add CAPTCHA and server-side rate limiting (for example, an Edge Function). The client-side honeypot is only a basic deterrent.
