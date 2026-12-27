CREATE OR REPLACE FUNCTION public.chat_start(p_secret text, p_name text, p_contact text, p_topic text, p_message text, p_client_id uuid, p_page text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE h text; r uuid;
BEGIN
  IF char_length(coalesce(p_secret, '')) NOT BETWEEN 32 AND 200 OR p_client_id IS NULL THEN
    RAISE EXCEPTION 'Invalid chat' USING errcode = '22023';
  END IF;
  h := encode(sha256(convert_to(p_secret, 'UTF8')), 'hex');
  -- the same first message sent twice is one chat
  SELECT id INTO r FROM public.chat_rooms WHERE secret_hash = h;
  IF r IS NOT NULL THEN RETURN r; END IF;
  IF NOT public.request_ip_allowed('chat-start', 5, 600) THEN
    RAISE EXCEPTION 'Too many chats' USING errcode = 'P0001';
  END IF;
  INSERT INTO public.chat_rooms (secret_hash, name, contact, topic, page)
  VALUES (h, trim(p_name), trim(p_contact), p_topic, left(p_page, 300)) RETURNING id INTO r;
  PERFORM set_config('app.chat_visitor', '1', true);
  INSERT INTO public.chat_messages (room_id, client_id, body) VALUES (r, p_client_id, trim(p_message));
  PERFORM set_config('app.chat_visitor', '', true);
  RETURN r;
END $function$;