-- Migração idempotente: Card de Acompanhamento Diário (30 Dias) - NeuroSync
-- Execute no SQL Editor do Supabase. Não apaga tabelas nem registros existentes.

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS dia_atual integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS ultimo_checkin timestamptz NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'users_dia_atual_range'
      AND conrelid = 'public.users'::regclass
  ) THEN
    ALTER TABLE public.users
      ADD CONSTRAINT users_dia_atual_range CHECK (dia_atual >= 1 AND dia_atual <= 31);
  END IF;
END $$;

-- GET /jornada equivalente via RPC autenticada (usa hora do servidor em America/Fortaleza)
CREATE OR REPLACE FUNCTION public.get_jornada()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_agora timestamptz := now();
  v_dia integer;
  v_ultimo timestamptz;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('status', 401, 'error', 'NAO_AUTENTICADO');
  END IF;

  INSERT INTO public.users (id, email, dia_atual, ultimo_checkin)
  SELECT v_user_id, COALESCE((auth.jwt() ->> 'email'), ''), 1, NULL
  WHERE NOT EXISTS (SELECT 1 FROM public.users u WHERE u.id = v_user_id);

  SELECT u.dia_atual, u.ultimo_checkin
    INTO v_dia, v_ultimo
  FROM public.users u
  WHERE u.id = v_user_id;

  RETURN jsonb_build_object(
    'status', 200,
    'dia_atual', v_dia,
    'ultimo_checkin', v_ultimo,
    'agora', v_agora
  );
END;
$$;

-- POST /jornada/checkin equivalente via RPC atômica (evita duplicidade em cliques simultâneos)
CREATE OR REPLACE FUNCTION public.checkin_jornada()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_agora timestamptz := now();
  v_dia integer;
  v_ultimo timestamptz;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('status', 401, 'error', 'NAO_AUTENTICADO');
  END IF;

  INSERT INTO public.users (id, email, dia_atual, ultimo_checkin)
  SELECT v_user_id, COALESCE((auth.jwt() ->> 'email'), ''), 1, NULL
  WHERE NOT EXISTS (SELECT 1 FROM public.users u WHERE u.id = v_user_id);

  UPDATE public.users u
  SET
    dia_atual = u.dia_atual + 1,
    ultimo_checkin = v_agora
  WHERE u.id = v_user_id
    AND u.dia_atual <= 30
    AND (
      u.ultimo_checkin IS NULL
      OR (u.ultimo_checkin AT TIME ZONE 'America/Fortaleza')::date
         < (v_agora AT TIME ZONE 'America/Fortaleza')::date
    )
  RETURNING u.dia_atual, u.ultimo_checkin
    INTO v_dia, v_ultimo;

  IF FOUND THEN
    RETURN jsonb_build_object(
      'status', 200,
      'dia_atual', v_dia,
      'ultimo_checkin', v_ultimo,
      'agora', v_agora
    );
  END IF;

  SELECT u.dia_atual, u.ultimo_checkin
    INTO v_dia, v_ultimo
  FROM public.users u
  WHERE u.id = v_user_id;

  IF v_dia > 30 THEN
    RETURN jsonb_build_object(
      'status', 409,
      'error', 'JORNADA_CONCLUIDA',
      'dia_atual', v_dia,
      'ultimo_checkin', v_ultimo,
      'agora', v_agora
    );
  END IF;

  RETURN jsonb_build_object(
    'status', 409,
    'error', 'JA_FEITO_HOJE',
    'dia_atual', v_dia,
    'ultimo_checkin', v_ultimo,
    'agora', v_agora
  );
END;
$$;

-- Reinicia o ciclo de 30 dias ao refazer o teste (apenas usuário autenticado)
CREATE OR REPLACE FUNCTION public.reset_jornada()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_agora timestamptz := now();
BEGIN
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('status', 401, 'error', 'NAO_AUTENTICADO');
  END IF;

  INSERT INTO public.users (id, email, dia_atual, ultimo_checkin)
  VALUES (v_user_id, COALESCE((auth.jwt() ->> 'email'), ''), 1, NULL)
  ON CONFLICT (id) DO UPDATE
  SET dia_atual = 1,
      ultimo_checkin = NULL;

  RETURN jsonb_build_object(
    'status', 200,
    'dia_atual', 1,
    'ultimo_checkin', NULL,
    'agora', v_agora
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_jornada() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.checkin_jornada() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.reset_jornada() FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.get_jornada() TO authenticated;
GRANT EXECUTE ON FUNCTION public.checkin_jornada() TO authenticated;
GRANT EXECUTE ON FUNCTION public.reset_jornada() TO authenticated;
