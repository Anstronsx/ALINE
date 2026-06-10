-- =============================================================================
-- Aline — esquema de usuarios, progreso, sesiones y analítica (startup)
-- Proyecto: ldbyjpsajqhqlkzevmvd
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. PERFILES (extiende auth.users — Google, email, etc.)
-- ---------------------------------------------------------------------------
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  username TEXT UNIQUE,
  display_name TEXT,
  avatar_url TEXT,
  auth_provider TEXT NOT NULL DEFAULT 'email',
  locale TEXT DEFAULT 'es',
  timezone TEXT DEFAULT 'America/Bogota',
  xp INTEGER NOT NULL DEFAULT 0 CHECK (xp >= 0),
  level INTEGER NOT NULL DEFAULT 1 CHECK (level >= 1),
  streak_days INTEGER NOT NULL DEFAULT 0 CHECK (streak_days >= 0),
  last_active_date DATE,
  last_seen_at TIMESTAMPTZ,
  total_session_seconds BIGINT NOT NULL DEFAULT 0 CHECK (total_session_seconds >= 0),
  lessons_completed INTEGER NOT NULL DEFAULT 0 CHECK (lessons_completed >= 0),
  onboarding_completed BOOLEAN NOT NULL DEFAULT false,
  unlocked_tools TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_profiles_email ON public.profiles(email);
CREATE INDEX idx_profiles_last_seen ON public.profiles(last_seen_at DESC);
CREATE INDEX idx_profiles_xp ON public.profiles(xp DESC);

-- ---------------------------------------------------------------------------
-- 2. ESTADO DE JUEGO (corazones, energía, cartas — reemplaza localStorage)
-- ---------------------------------------------------------------------------
CREATE TABLE public.user_game_state (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  hearts INTEGER NOT NULL DEFAULT 10 CHECK (hearts >= 0 AND hearts <= 10),
  energy INTEGER NOT NULL DEFAULT 40 CHECK (energy >= 0),
  last_daily_refill DATE NOT NULL DEFAULT CURRENT_DATE,
  cards JSONB NOT NULL DEFAULT '{"shield":1,"xp_boost":1}'::jsonb,
  aids JSONB NOT NULL DEFAULT '{"hint":1,"full_help":0}'::jsonb,
  merch_owned JSONB NOT NULL DEFAULT '{}'::jsonb,
  effects JSONB NOT NULL DEFAULT '{"shieldCharges":0,"xpBoostLessons":0}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- 3. PREFERENCIAS
-- ---------------------------------------------------------------------------
CREATE TABLE public.user_preferences (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  theme TEXT NOT NULL DEFAULT 'system' CHECK (theme IN ('light', 'dark', 'system')),
  email_notifications BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- 4. PROGRESO POR LECCIÓN
-- ---------------------------------------------------------------------------
CREATE TABLE public.user_lesson_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  lesson_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'started'
    CHECK (status IN ('started', 'completed', 'abandoned')),
  xp_earned INTEGER NOT NULL DEFAULT 0 CHECK (xp_earned >= 0),
  attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  mistakes INTEGER NOT NULL DEFAULT 0 CHECK (mistakes >= 0),
  time_spent_seconds INTEGER NOT NULL DEFAULT 0 CHECK (time_spent_seconds >= 0),
  first_started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, course_id, lesson_id)
);

CREATE INDEX idx_lesson_progress_user ON public.user_lesson_progress(user_id);
CREATE INDEX idx_lesson_progress_course ON public.user_lesson_progress(course_id, lesson_id);
CREATE INDEX idx_lesson_progress_completed ON public.user_lesson_progress(completed_at DESC)
  WHERE status = 'completed';

-- ---------------------------------------------------------------------------
-- 5. INTENTOS POR LECCIÓN (dificultad, errores, ayudas)
-- ---------------------------------------------------------------------------
CREATE TABLE public.lesson_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  lesson_type TEXT NOT NULL,
  success BOOLEAN NOT NULL DEFAULT false,
  mistakes INTEGER NOT NULL DEFAULT 0 CHECK (mistakes >= 0),
  hearts_lost INTEGER NOT NULL DEFAULT 0 CHECK (hearts_lost >= 0),
  energy_spent INTEGER NOT NULL DEFAULT 0 CHECK (energy_spent >= 0),
  used_hint BOOLEAN NOT NULL DEFAULT false,
  used_full_help BOOLEAN NOT NULL DEFAULT false,
  used_solution BOOLEAN NOT NULL DEFAULT false,
  used_ai_mentor BOOLEAN NOT NULL DEFAULT false,
  time_spent_seconds INTEGER NOT NULL DEFAULT 0 CHECK (time_spent_seconds >= 0),
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at TIMESTAMPTZ
);

CREATE INDEX idx_lesson_attempts_user ON public.lesson_attempts(user_id, started_at DESC);
CREATE INDEX idx_lesson_attempts_lesson ON public.lesson_attempts(course_id, lesson_id);
CREATE INDEX idx_lesson_attempts_failures ON public.lesson_attempts(course_id, lesson_id)
  WHERE success = false;

-- ---------------------------------------------------------------------------
-- 6. SESIONES (quién entra, cuánto se queda)
-- ---------------------------------------------------------------------------
CREATE TABLE public.user_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ended_at TIMESTAMPTZ,
  duration_seconds INTEGER CHECK (duration_seconds IS NULL OR duration_seconds >= 0),
  entry_path TEXT NOT NULL DEFAULT '/',
  exit_path TEXT,
  referrer TEXT,
  device_type TEXT CHECK (device_type IN ('mobile', 'tablet', 'desktop', 'unknown')),
  user_agent TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true
);

CREATE INDEX idx_sessions_user ON public.user_sessions(user_id, started_at DESC);
CREATE INDEX idx_sessions_active ON public.user_sessions(user_id) WHERE is_active = true;
CREATE INDEX idx_sessions_entry ON public.user_sessions(entry_path);

-- ---------------------------------------------------------------------------
-- 7. NAVEGACIÓN (dónde entran, qué páginas visitan)
-- ---------------------------------------------------------------------------
CREATE TABLE public.page_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  session_id UUID REFERENCES public.user_sessions(id) ON DELETE SET NULL,
  path TEXT NOT NULL,
  page_title TEXT,
  entered_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  exited_at TIMESTAMPTZ,
  duration_seconds INTEGER CHECK (duration_seconds IS NULL OR duration_seconds >= 0)
);

CREATE INDEX idx_page_views_user ON public.page_views(user_id, entered_at DESC);
CREATE INDEX idx_page_views_path ON public.page_views(path);
CREATE INDEX idx_page_views_session ON public.page_views(session_id);

-- ---------------------------------------------------------------------------
-- 8. EVENTOS DE AUTENTICACIÓN (login, logout, Google)
-- ---------------------------------------------------------------------------
CREATE TABLE public.auth_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL CHECK (event_type IN (
    'signup', 'login', 'logout', 'oauth_google', 'oauth_callback',
    'password_reset', 'session_refresh', 'account_deleted'
  )),
  provider TEXT,
  path TEXT,
  user_agent TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_auth_events_user ON public.auth_events(user_id, created_at DESC);
CREATE INDEX idx_auth_events_type ON public.auth_events(event_type, created_at DESC);

-- ---------------------------------------------------------------------------
-- 9. EVENTOS DE PRODUCTO (tienda, AI, soluciones, etc.)
-- ---------------------------------------------------------------------------
CREATE TABLE public.product_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  session_id UUID REFERENCES public.user_sessions(id) ON DELETE SET NULL,
  event_name TEXT NOT NULL,
  path TEXT,
  properties JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_product_events_user ON public.product_events(user_id, created_at DESC);
CREATE INDEX idx_product_events_name ON public.product_events(event_name, created_at DESC);

-- ---------------------------------------------------------------------------
-- 10. RESUMEN DIARIO (métricas de negocio por usuario/día)
-- ---------------------------------------------------------------------------
CREATE TABLE public.daily_activity (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  activity_date DATE NOT NULL,
  sessions_count INTEGER NOT NULL DEFAULT 0 CHECK (sessions_count >= 0),
  total_time_seconds INTEGER NOT NULL DEFAULT 0 CHECK (total_time_seconds >= 0),
  pages_visited INTEGER NOT NULL DEFAULT 0 CHECK (pages_visited >= 0),
  lessons_started INTEGER NOT NULL DEFAULT 0 CHECK (lessons_started >= 0),
  lessons_completed INTEGER NOT NULL DEFAULT 0 CHECK (lessons_completed >= 0),
  xp_earned INTEGER NOT NULL DEFAULT 0 CHECK (xp_earned >= 0),
  mistakes_total INTEGER NOT NULL DEFAULT 0 CHECK (mistakes_total >= 0),
  ai_mentor_uses INTEGER NOT NULL DEFAULT 0 CHECK (ai_mentor_uses >= 0),
  PRIMARY KEY (user_id, activity_date)
);

CREATE INDEX idx_daily_activity_date ON public.daily_activity(activity_date DESC);

-- ---------------------------------------------------------------------------
-- FUNCIONES AUXILIARES
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.level_from_xp(xp_val INTEGER)
RETURNS INTEGER
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT GREATEST(1, (xp_val / 200) + 1);
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  provider TEXT;
  display TEXT;
  avatar TEXT;
BEGIN
  provider := COALESCE(NEW.raw_app_meta_data->>'provider', 'email');
  IF provider = 'email' AND NEW.raw_app_meta_data->>'providers' IS NOT NULL THEN
    provider := COALESCE(
      (NEW.raw_app_meta_data->'providers'->>0),
      'email'
    );
  END IF;

  display := COALESCE(
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'name',
    NEW.raw_user_meta_data->>'display_name',
    split_part(NEW.email, '@', 1)
  );

  avatar := COALESCE(
    NEW.raw_user_meta_data->>'avatar_url',
    NEW.raw_user_meta_data->>'picture'
  );

  INSERT INTO public.profiles (
    id, email, username, display_name, avatar_url, auth_provider, last_seen_at
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    display,
    avatar,
    provider,
    now()
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    display_name = COALESCE(EXCLUDED.display_name, profiles.display_name),
    avatar_url = COALESCE(EXCLUDED.avatar_url, profiles.avatar_url),
    auth_provider = EXCLUDED.auth_provider,
    updated_at = now();

  INSERT INTO public.user_game_state (user_id) VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.user_preferences (user_id) VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.auth_events (user_id, event_type, provider, metadata)
  VALUES (
    NEW.id,
    CASE WHEN provider IN ('google', 'github', 'apple') THEN 'oauth_' || provider ELSE 'signup' END,
    provider,
    jsonb_build_object('email', NEW.email)
  );

  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.sync_profile_on_lesson_complete()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'completed' AND (OLD IS NULL OR OLD.status IS DISTINCT FROM 'completed') THEN
    UPDATE public.profiles p
    SET
      xp = p.xp + NEW.xp_earned,
      level = public.level_from_xp(p.xp + NEW.xp_earned),
      lessons_completed = p.lessons_completed + 1,
      last_active_date = CURRENT_DATE,
      last_seen_at = now(),
      updated_at = now()
    WHERE p.id = NEW.user_id;

    INSERT INTO public.daily_activity (user_id, activity_date, lessons_completed, xp_earned)
    VALUES (NEW.user_id, CURRENT_DATE, 1, NEW.xp_earned)
    ON CONFLICT (user_id, activity_date) DO UPDATE SET
      lessons_completed = daily_activity.lessons_completed + 1,
      xp_earned = daily_activity.xp_earned + EXCLUDED.xp_earned;
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.end_user_session(p_session_id UUID, p_exit_path TEXT DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
  v_started TIMESTAMPTZ;
  v_duration INTEGER;
BEGIN
  SELECT user_id, started_at INTO v_user_id, v_started
  FROM public.user_sessions
  WHERE id = p_session_id AND is_active = true AND user_id = auth.uid();

  IF NOT FOUND THEN RETURN; END IF;

  v_duration := GREATEST(0, EXTRACT(EPOCH FROM (now() - v_started))::INTEGER);

  UPDATE public.user_sessions
  SET
    ended_at = now(),
    duration_seconds = v_duration,
    exit_path = COALESCE(p_exit_path, exit_path),
    is_active = false
  WHERE id = p_session_id;

  UPDATE public.profiles
  SET
    total_session_seconds = total_session_seconds + v_duration,
    last_seen_at = now(),
    updated_at = now()
  WHERE id = v_user_id;

  INSERT INTO public.daily_activity (user_id, activity_date, sessions_count, total_time_seconds)
  VALUES (v_user_id, CURRENT_DATE, 1, v_duration)
  ON CONFLICT (user_id, activity_date) DO UPDATE SET
    sessions_count = daily_activity.sessions_count + 1,
    total_time_seconds = daily_activity.total_time_seconds + EXCLUDED.total_time_seconds;
END;
$$;

-- ---------------------------------------------------------------------------
-- TRIGGERS
-- ---------------------------------------------------------------------------
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TRIGGER user_game_state_updated_at
  BEFORE UPDATE ON public.user_game_state
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TRIGGER user_preferences_updated_at
  BEFORE UPDATE ON public.user_preferences
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TRIGGER user_lesson_progress_updated_at
  BEFORE UPDATE ON public.user_lesson_progress
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TRIGGER on_lesson_completed_sync_profile
  AFTER INSERT OR UPDATE ON public.user_lesson_progress
  FOR EACH ROW EXECUTE FUNCTION public.sync_profile_on_lesson_complete();

-- ---------------------------------------------------------------------------
-- VISTAS DE ANALÍTICA (solo service_role / dashboard interno)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE VIEW public.analytics_daily_active_users
WITH (security_invoker = true)
AS
SELECT
  activity_date,
  COUNT(DISTINCT user_id) AS active_users,
  SUM(sessions_count) AS total_sessions,
  SUM(total_time_seconds) AS total_time_seconds,
  SUM(lessons_completed) AS lessons_completed,
  SUM(xp_earned) AS xp_earned
FROM public.daily_activity
GROUP BY activity_date
ORDER BY activity_date DESC;

CREATE OR REPLACE VIEW public.analytics_lesson_difficulty
WITH (security_invoker = true)
AS
SELECT
  course_id,
  lesson_id,
  lesson_type,
  COUNT(*) AS total_attempts,
  COUNT(*) FILTER (WHERE success = false) AS failed_attempts,
  ROUND(
    100.0 * COUNT(*) FILTER (WHERE success = false) / NULLIF(COUNT(*), 0),
    1
  ) AS failure_rate_pct,
  ROUND(AVG(time_spent_seconds) FILTER (WHERE success = true), 0) AS avg_success_seconds,
  ROUND(AVG(mistakes), 1) AS avg_mistakes,
  COUNT(*) FILTER (WHERE used_solution OR used_full_help) AS help_used_count
FROM public.lesson_attempts
WHERE finished_at IS NOT NULL
GROUP BY course_id, lesson_id, lesson_type
ORDER BY failure_rate_pct DESC NULLS LAST, total_attempts DESC;

CREATE OR REPLACE VIEW public.analytics_top_entry_pages
WITH (security_invoker = true)
AS
SELECT
  entry_path,
  COUNT(*) AS session_count,
  COUNT(DISTINCT user_id) AS unique_users,
  ROUND(AVG(duration_seconds) FILTER (WHERE duration_seconds IS NOT NULL), 0) AS avg_duration_seconds
FROM public.user_sessions
WHERE started_at >= now() - INTERVAL '30 days'
GROUP BY entry_path
ORDER BY session_count DESC;

CREATE OR REPLACE VIEW public.analytics_auth_summary
WITH (security_invoker = true)
AS
SELECT
  event_type,
  provider,
  DATE(created_at) AS event_date,
  COUNT(*) AS event_count
FROM public.auth_events
GROUP BY event_type, provider, DATE(created_at)
ORDER BY event_date DESC, event_count DESC;

-- ---------------------------------------------------------------------------
-- ROW LEVEL SECURITY
-- ---------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_game_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auth_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_activity ENABLE ROW LEVEL SECURITY;

-- profiles
CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_select_leaderboard" ON public.profiles FOR SELECT TO authenticated
  USING (true);

-- user_game_state
CREATE POLICY "game_state_own" ON public.user_game_state FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- user_preferences
CREATE POLICY "preferences_own" ON public.user_preferences FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- user_lesson_progress
CREATE POLICY "lesson_progress_own" ON public.user_lesson_progress FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- lesson_attempts
CREATE POLICY "lesson_attempts_own" ON public.lesson_attempts FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- user_sessions
CREATE POLICY "sessions_own" ON public.user_sessions FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- page_views
CREATE POLICY "page_views_own" ON public.page_views FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- auth_events: insert own, read own
CREATE POLICY "auth_events_insert_own" ON public.auth_events FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "auth_events_select_own" ON public.auth_events FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- product_events
CREATE POLICY "product_events_own" ON public.product_events FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- daily_activity
CREATE POLICY "daily_activity_own" ON public.daily_activity FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- Analytics views: revoke from public API roles (dashboard con service_role)
REVOKE ALL ON public.analytics_daily_active_users FROM anon, authenticated;
REVOKE ALL ON public.analytics_lesson_difficulty FROM anon, authenticated;
REVOKE ALL ON public.analytics_top_entry_pages FROM anon, authenticated;
REVOKE ALL ON public.analytics_auth_summary FROM anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_game_state TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_preferences TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_lesson_progress TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lesson_attempts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_sessions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.page_views TO authenticated;
GRANT SELECT, INSERT ON public.auth_events TO authenticated;
GRANT SELECT, INSERT ON public.product_events TO authenticated;
GRANT SELECT ON public.daily_activity TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT EXECUTE ON FUNCTION public.end_user_session(UUID, TEXT) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.end_user_session(UUID, TEXT) FROM anon, PUBLIC;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.sync_profile_on_lesson_complete() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.touch_updated_at() FROM PUBLIC, anon, authenticated;
