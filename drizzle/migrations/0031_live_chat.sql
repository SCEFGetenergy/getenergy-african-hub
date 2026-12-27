CREATE TABLE public.chat_rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  secret_hash text NOT NULL UNIQUE,
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  contact text NOT NULL CHECK (char_length(contact) BETWEEN 5 AND 255),
  topic text NOT NULL CHECK (char_length(topic) BETWEEN 1 AND 60),
  page text CHECK (char_length(page) <= 300),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','closed')),
  last_from text NOT NULL DEFAULT 'visitor' CHECK (last_from IN ('visitor','staff')),
  last_text text NOT NULL DEFAULT '',
  message_count int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX chat_rooms_list_idx ON public.chat_rooms (status, updated_at DESC);

CREATE TABLE public.chat_messages (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  room_id uuid NOT NULL REFERENCES public.chat_rooms(id) ON DELETE CASCADE,
  client_id uuid NOT NULL UNIQUE,
  sender text NOT NULL DEFAULT 'staff' CHECK (sender IN ('visitor','staff')),
  staff_id uuid,
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 2000),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX chat_messages_room_idx ON public.chat_messages (room_id, id);

CREATE TABLE public.chat_presence (
  user_id uuid PRIMARY KEY,
  seen_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT (id, name, contact, topic, page, status, last_from, last_text, message_count, created_at, updated_at) ON public.chat_rooms TO authenticated;
GRANT UPDATE (status) ON public.chat_rooms TO authenticated;
GRANT SELECT ON public.chat_messages TO authenticated;
GRANT INSERT (room_id, client_id, body) ON public.chat_messages TO authenticated;
GRANT ALL ON public.chat_rooms, public.chat_messages, public.chat_presence TO service_role;

ALTER TABLE public.chat_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_presence ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Team reads chats" ON public.chat_rooms FOR SELECT TO authenticated
  USING (public.has_permission(auth.uid(), 'view_requests'));
CREATE POLICY "Team closes chats" ON public.chat_rooms FOR UPDATE TO authenticated
  USING (public.has_permission(auth.uid(), 'view_requests')) WITH CHECK (public.has_permission(auth.uid(), 'view_requests'));
CREATE POLICY "Team reads chat messages" ON public.chat_messages FOR SELECT TO authenticated
  USING (public.has_permission(auth.uid(), 'view_requests'));
CREATE POLICY "Team replies" ON public.chat_messages FOR INSERT TO authenticated
  WITH CHECK (public.has_permission(auth.uid(), 'view_requests'));

-- Visitor functions mark their own inserts; everything else is a signed-in team member's reply.
CREATE FUNCTION public.stamp_chat() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF current_setting('app.chat_visitor', true) = '1' THEN
    NEW.sender := 'visitor'; NEW.staff_id := NULL;
  ELSE
    NEW.sender := 'staff'; NEW.staff_id := auth.uid();
  END IF;
  NEW.created_at := now();
  UPDATE public.chat_rooms SET updated_at = now(), last_from = NEW.sender, last_text = left(NEW.body, 140),
    message_count = message_count + 1, status = 'open' WHERE id = NEW.room_id;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.stamp_chat() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER stamp_chat BEFORE INSERT ON public.chat_messages FOR EACH ROW EXECUTE FUNCTION public.stamp_chat();

CREATE FUNCTION public.chat_online() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS
$$ SELECT EXISTS (SELECT 1 FROM public.chat_presence WHERE seen_at > now() - interval '90 seconds') $$;

CREATE FUNCTION public.chat_start(p_secret text, p_name text, p_contact text, p_topic text, p_message text, p_client_id uuid, p_page text DEFAULT NULL)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE h text; r uuid;
BEGIN
  IF char_length(coalesce(p_secret, '')) NOT BETWEEN 32 AND 200 OR p_client_id IS NULL THEN
    RAISE EXCEPTION 'Invalid chat' USING errcode = '22023';
  END IF;
  h := encode(sha256(convert_to(p_secret, 'UTF8')), 'hex');
  -- the same first message sent twice is one chat
  SELECT id INTO r FROM public.chat_rooms WHERE secret_hash = h;
  IF r IS NOT NULL THEN RETURN r; END IF;
  INSERT INTO public.chat_rooms (secret_hash, name, contact, topic, page)
  VALUES (h, trim(p_name), trim(p_contact), p_topic, left(p_page, 300)) RETURNING id INTO r;
  PERFORM set_config('app.chat_visitor', '1', true);
  INSERT INTO public.chat_messages (room_id, client_id, body) VALUES (r, p_client_id, trim(p_message));
  PERFORM set_config('app.chat_visitor', '', true);
  RETURN r;
END $$;

CREATE FUNCTION public.chat_send(p_room uuid, p_secret text, p_message text, p_client_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM 1 FROM public.chat_rooms WHERE id = p_room AND secret_hash = encode(sha256(convert_to(coalesce(p_secret, ''), 'UTF8')), 'hex') FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Chat not found' USING errcode = 'P0002'; END IF;
  IF EXISTS (SELECT 1 FROM public.chat_messages WHERE client_id = p_client_id AND room_id = p_room) THEN RETURN; END IF;
  IF (SELECT message_count FROM public.chat_rooms WHERE id = p_room) >= 1000 THEN
    RAISE EXCEPTION 'Too many messages' USING errcode = 'P0001';
  END IF;
  PERFORM set_config('app.chat_visitor', '1', true);
  INSERT INTO public.chat_messages (room_id, client_id, body) VALUES (p_room, p_client_id, trim(p_message));
  PERFORM set_config('app.chat_visitor', '', true);
END $$;

CREATE FUNCTION public.chat_read(p_room uuid, p_secret text, p_after bigint DEFAULT 0)
RETURNS json LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE s text;
BEGIN
  SELECT status INTO s FROM public.chat_rooms WHERE id = p_room AND secret_hash = encode(sha256(convert_to(coalesce(p_secret, ''), 'UTF8')), 'hex');
  IF s IS NULL THEN RAISE EXCEPTION 'Chat not found' USING errcode = 'P0002'; END IF;
  RETURN json_build_object('status', s, 'online', public.chat_online(), 'messages', coalesce((
    SELECT json_agg(json_build_object('id', m.id, 'client_id', m.client_id, 'sender', m.sender, 'body', m.body, 'created_at', m.created_at) ORDER BY m.id)
    FROM (SELECT * FROM public.chat_messages WHERE room_id = p_room AND id > p_after ORDER BY id LIMIT 200) m), '[]'::json));
END $$;

CREATE FUNCTION public.chat_seen() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_permission(auth.uid(), 'view_requests') THEN RAISE EXCEPTION 'Team only' USING errcode = '42501'; END IF;
  INSERT INTO public.chat_presence (user_id) VALUES (auth.uid()) ON CONFLICT (user_id) DO UPDATE SET seen_at = now();
END $$;

REVOKE ALL ON FUNCTION public.chat_online(), public.chat_start(text,text,text,text,text,uuid,text), public.chat_send(uuid,text,text,uuid),
  public.chat_read(uuid,text,bigint), public.chat_seen() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.chat_online(), public.chat_start(text,text,text,text,text,uuid,text), public.chat_send(uuid,text,text,uuid),
  public.chat_read(uuid,text,bigint) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.chat_seen() TO authenticated;

CREATE TRIGGER chat_started_alert AFTER INSERT ON public.chat_rooms FOR EACH ROW EXECUTE FUNCTION public.notify_new_lead();