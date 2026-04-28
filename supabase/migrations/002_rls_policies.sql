-- Row-Level Security policies
-- NOTE: These are permissive initial policies gated by the anon key.
-- Tighten when proper Supabase Auth (JWT-based) is adopted.

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE xp_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_canvases ENABLE ROW LEVEL SECURITY;

-- Allow anon key full access (temporary — replace with auth.uid() policies later)
CREATE POLICY "anon_users_all" ON users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_sessions_all" ON sessions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_xp_events_all" ON xp_events FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_saved_canvases_all" ON saved_canvases FOR ALL USING (true) WITH CHECK (true);
