-- Add subscription_active column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN subscription_active BOOLEAN DEFAULT false;

-- Add subscription_expires_at column to track subscription end date
ALTER TABLE public.profiles 
ADD COLUMN subscription_expires_at TIMESTAMP WITH TIME ZONE;