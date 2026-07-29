CREATE TABLE public.rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL DEFAULT 'Private Room',
  game text NOT NULL DEFAULT 'housie',
  host_id text NOT NULL,
  status text NOT NULL DEFAULT 'lobby',
  called integer[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.room_players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  player_id text NOT NULL,
  name text NOT NULL,
  ticket jsonb,
  is_host boolean NOT NULL DEFAULT false,
  joined_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (room_id, player_id)
);

CREATE INDEX room_players_room_idx ON public.room_players(room_id);

GRANT SELECT ON public.rooms TO anon, authenticated;
GRANT SELECT ON public.room_players TO anon, authenticated;
GRANT ALL ON public.rooms TO service_role;
GRANT ALL ON public.room_players TO service_role;

ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_players ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Rooms are publicly readable" ON public.rooms FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Room players are publicly readable" ON public.room_players FOR SELECT TO anon, authenticated USING (true);

CREATE OR REPLACE FUNCTION public.generate_room_code()
RETURNS text
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  chars text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  candidate text;
  i integer;
BEGIN
  LOOP
    candidate := '';
    FOR i IN 1..6 LOOP
      candidate := candidate || substr(chars, 1 + floor(random() * length(chars))::int, 1);
    END LOOP;
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.rooms r WHERE r.code = candidate);
  END LOOP;
  RETURN candidate;
END;
$$;

CREATE OR REPLACE FUNCTION public.create_room(
  p_host_id text,
  p_host_name text,
  p_room_name text DEFAULT 'Private Room',
  p_game text DEFAULT 'housie',
  p_ticket jsonb DEFAULT NULL
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_code text;
  v_room_id uuid;
BEGIN
  IF p_host_id IS NULL OR length(trim(p_host_id)) < 8 THEN
    RAISE EXCEPTION 'invalid_player';
  END IF;

  v_code := public.generate_room_code();

  INSERT INTO public.rooms (code, name, game, host_id)
  VALUES (v_code, left(coalesce(nullif(trim(p_room_name), ''), 'Private Room'), 60), left(coalesce(p_game, 'housie'), 20), p_host_id)
  RETURNING id INTO v_room_id;

  INSERT INTO public.room_players (room_id, player_id, name, ticket, is_host)
  VALUES (v_room_id, p_host_id, left(coalesce(nullif(trim(p_host_name), ''), 'Host'), 30), p_ticket, true);

  RETURN v_code;
END;
$$;

CREATE OR REPLACE FUNCTION public.join_room(
  p_code text,
  p_player_id text,
  p_player_name text,
  p_ticket jsonb DEFAULT NULL
)
RETURNS public.rooms
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_room public.rooms;
  v_code text := upper(trim(coalesce(p_code, '')));
BEGIN
  IF v_code !~ '^[A-Z0-9]{4,8}$' THEN
    RAISE EXCEPTION 'invalid_code';
  END IF;
  IF p_player_id IS NULL OR length(trim(p_player_id)) < 8 THEN
    RAISE EXCEPTION 'invalid_player';
  END IF;

  SELECT * INTO v_room FROM public.rooms WHERE code = v_code;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'room_not_found';
  END IF;
  IF v_room.status = 'ended' THEN
    RAISE EXCEPTION 'room_closed';
  END IF;

  INSERT INTO public.room_players (room_id, player_id, name, ticket, is_host)
  VALUES (v_room.id, p_player_id, left(coalesce(nullif(trim(p_player_name), ''), 'Player'), 30), p_ticket, p_player_id = v_room.host_id)
  ON CONFLICT (room_id, player_id)
  DO UPDATE SET name = EXCLUDED.name,
                ticket = coalesce(public.room_players.ticket, EXCLUDED.ticket);

  RETURN v_room;
END;
$$;

CREATE OR REPLACE FUNCTION public.start_room(p_code text, p_host_id text)
RETURNS public.rooms
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_room public.rooms;
BEGIN
  SELECT * INTO v_room FROM public.rooms WHERE code = upper(trim(coalesce(p_code, ''))) FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'room_not_found';
  END IF;
  IF v_room.host_id IS DISTINCT FROM p_host_id THEN
    RAISE EXCEPTION 'not_host';
  END IF;

  UPDATE public.rooms SET status = 'live', updated_at = now()
  WHERE id = v_room.id
  RETURNING * INTO v_room;

  RETURN v_room;
END;
$$;

CREATE OR REPLACE FUNCTION public.call_next_number(p_code text, p_host_id text)
RETURNS public.rooms
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_room public.rooms;
  v_next integer;
BEGIN
  SELECT * INTO v_room FROM public.rooms WHERE code = upper(trim(coalesce(p_code, ''))) FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'room_not_found';
  END IF;
  IF v_room.host_id IS DISTINCT FROM p_host_id THEN
    RAISE EXCEPTION 'not_host';
  END IF;
  IF array_length(v_room.called, 1) >= 90 THEN
    RETURN v_room;
  END IF;

  SELECT n INTO v_next
  FROM generate_series(1, 90) AS n
  WHERE NOT (n = ANY (v_room.called))
  ORDER BY random()
  LIMIT 1;

  UPDATE public.rooms
  SET called = array_append(called, v_next), status = 'live', updated_at = now()
  WHERE id = v_room.id
  RETURNING * INTO v_room;

  RETURN v_room;
END;
$$;

CREATE OR REPLACE FUNCTION public.end_room(p_code text, p_host_id text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.rooms SET status = 'ended', updated_at = now()
  WHERE code = upper(trim(coalesce(p_code, ''))) AND host_id = p_host_id;
END;
$$;

REVOKE ALL ON FUNCTION public.generate_room_code() FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_room(text, text, text, text, jsonb) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.join_room(text, text, text, jsonb) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.start_room(text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.call_next_number(text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.end_room(text, text) TO anon, authenticated;

ALTER TABLE public.rooms REPLICA IDENTITY FULL;
ALTER TABLE public.room_players REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.rooms;
ALTER PUBLICATION supabase_realtime ADD TABLE public.room_players;