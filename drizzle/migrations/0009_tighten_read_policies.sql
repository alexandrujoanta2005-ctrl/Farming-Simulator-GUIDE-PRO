DROP POLICY IF EXISTS "auth read notifications" ON public.notifications;
CREATE POLICY "signed-in read notifications" ON public.notifications FOR SELECT TO authenticated USING (auth.uid() IS NOT NULL);
DROP POLICY IF EXISTS "auth read settings" ON public.site_settings;
CREATE POLICY "signed-in read settings" ON public.site_settings FOR SELECT TO authenticated USING (auth.uid() IS NOT NULL);
DROP POLICY IF EXISTS "auth read messages" ON public.messages;
CREATE POLICY "signed-in read messages" ON public.messages FOR SELECT TO authenticated USING (auth.uid() IS NOT NULL);
DROP POLICY IF EXISTS "public read images" ON storage.objects;
CREATE POLICY "admins read images" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'images' AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'secondary_admin'::public.app_role)));