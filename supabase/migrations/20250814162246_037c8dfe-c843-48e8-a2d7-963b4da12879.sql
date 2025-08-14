-- Fix security warnings by setting search_path for functions
CREATE OR REPLACE FUNCTION public.get_days_until_review(next_review_date DATE)
RETURNS INTEGER
LANGUAGE SQL
IMMUTABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT CASE 
    WHEN next_review_date::date - CURRENT_DATE < 0 THEN 0
    ELSE next_review_date::date - CURRENT_DATE
  END;
$$;

CREATE OR REPLACE FUNCTION public.complete_topic_review(topic_id UUID)
RETURNS TABLE(success BOOLEAN, next_review_date DATE, review_count INTEGER)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_topic RECORD;
  intervals INTEGER[] := ARRAY[2, 2, 7, 30];
  next_interval INTEGER;
  new_review_date DATE;
BEGIN
  -- Get current topic data
  SELECT * INTO current_topic 
  FROM public.topics 
  WHERE id = topic_id AND user_id = auth.uid();
  
  IF NOT FOUND THEN
    RETURN QUERY SELECT false, NULL::DATE, 0;
    RETURN;
  END IF;
  
  -- Calculate next interval
  IF current_topic.current_interval_index + 1 <= array_length(intervals, 1) THEN
    next_interval := intervals[current_topic.current_interval_index + 1];
  ELSE
    -- After completing all intervals, repeat the last one (30 days)
    next_interval := intervals[array_length(intervals, 1)];
  END IF;
  
  -- Calculate new review date
  new_review_date := CURRENT_DATE + next_interval;
  
  -- Update the topic
  UPDATE public.topics 
  SET 
    review_count = current_topic.review_count + 1,
    current_interval_index = LEAST(current_topic.current_interval_index + 1, array_length(intervals, 1)),
    next_review_date = new_review_date,
    last_reviewed_at = now(),
    streak = current_topic.streak + 1,
    completed = false,
    updated_at = now()
  WHERE id = topic_id AND user_id = auth.uid();
  
  RETURN QUERY SELECT true, new_review_date, current_topic.review_count + 1;
END;
$$;