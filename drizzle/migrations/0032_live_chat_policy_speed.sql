DROP POLICY "Team reads chats" ON public.chat_rooms;
DROP POLICY "Team closes chats" ON public.chat_rooms;
DROP POLICY "Team reads chat messages" ON public.chat_messages;
DROP POLICY "Team replies" ON public.chat_messages;
CREATE POLICY "Team reads chats" ON public.chat_rooms FOR SELECT TO authenticated
  USING ((SELECT public.has_permission((SELECT auth.uid()), 'view_requests')));
CREATE POLICY "Team closes chats" ON public.chat_rooms FOR UPDATE TO authenticated
  USING ((SELECT public.has_permission((SELECT auth.uid()), 'view_requests')))
  WITH CHECK ((SELECT public.has_permission((SELECT auth.uid()), 'view_requests')));
CREATE POLICY "Team reads chat messages" ON public.chat_messages FOR SELECT TO authenticated
  USING ((SELECT public.has_permission((SELECT auth.uid()), 'view_requests')));
CREATE POLICY "Team replies" ON public.chat_messages FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.has_permission((SELECT auth.uid()), 'view_requests')));