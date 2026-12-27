CREATE TRIGGER academy_exam_result_alert
AFTER UPDATE ON public.academy_exam_sittings
FOR EACH ROW
WHEN (OLD.status IS DISTINCT FROM 'approved' AND NEW.status = 'approved')
EXECUTE FUNCTION public.notify_new_lead();