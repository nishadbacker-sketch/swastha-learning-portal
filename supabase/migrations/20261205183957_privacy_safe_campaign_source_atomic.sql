CREATE OR REPLACE FUNCTION public.swastha_record_public_screening(p_request jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_enquiry uuid;
  v_student uuid;
  v_code text;
  v_submission uuid;
  v_answers jsonb := p_request->'screening_answers';
begin
  if jsonb_typeof(v_answers) is distinct from 'object'
     or (select count(*) from jsonb_each_text(v_answers)) <> 25
     or exists (
       select 1 from jsonb_each_text(v_answers) a
       where a.key !~ '^(?:[1-9]|1[0-9]|2[0-5])$'
       or a.value not in ('yes','sometimes','no')
     ) then
    raise exception 'Invalid questionnaire';
  end if;
  -- Single transaction: appointment, permanent student ID, and all answers.
  -- A phone number can be shared by siblings and is not a secure identifier.
  insert into public.appointment_enquiries
    (submission_key,guardian_name,whatsapp_number,contact_differs,contact_number,
     child_name,date_of_birth,age_range,current_class,preferred_date,preferred_time,
     reason,consent,source)
  values (
    (p_request->>'submission_key')::uuid,p_request->>'guardian_name',p_request->>'whatsapp_number',
    coalesce((p_request->>'contact_differs')::boolean,false),nullif(p_request->>'contact_number',''),
    p_request->>'child_name',(p_request->>'date_of_birth')::date,nullif(p_request->>'age_range',''),
    p_request->>'current_class',nullif(p_request->>'preferred_date','')::date,
    nullif(p_request->>'preferred_time',''),p_request->>'reason',true,
    'website_appointment'
  ) returning id into v_enquiry;
  insert into public.students (full_name,date_of_birth,current_class,preferred_language,status)
  values (p_request->>'child_name',(p_request->>'date_of_birth')::date,p_request->>'current_class','en','pending')
  returning id,student_code into v_student,v_code;
  insert into public.child_screening_submissions
    (student_id,appointment_enquiry_id,guardian_whatsapp,responses,source)
  values (v_student,v_enquiry,p_request->>'whatsapp_number',v_answers,
    case when p_request->>'campaign_source' = 'meta_trial' then 'public_free_screening_meta_trial' else 'public_free_screening' end)
  returning id into v_submission;
  return jsonb_build_object('student_code',v_code,'screening_id',v_submission);
end;
$function$
;
