import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface RegisterUserPayload {
  userId: string
  deviceToken: string
  email: string
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { userId, deviceToken, email }: RegisterUserPayload = await req.json()
    const oneSignalAppId = Deno.env.get('ONESIGNAL_APP_ID')
    const oneSignalApiKey = Deno.env.get('ONESIGNAL_API_KEY')

    if (!oneSignalAppId || !oneSignalApiKey) {
      console.error('OneSignal credentials missing')
      return new Response(
        JSON.stringify({ error: 'OneSignal not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Determine device type based on token format
    const isAndroid = deviceToken.includes(':') || deviceToken.length > 100
    const deviceType = isAndroid ? 1 : 0 // 1 = Android, 0 = iOS

    console.log(`Registering device - Type: ${deviceType === 1 ? 'Android' : 'iOS'}, User: ${userId}`)

    // Register user with OneSignal using external user ID
    const oneSignalResponse = await fetch('https://onesignal.com/api/v1/players', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${oneSignalApiKey}`
      },
      body: JSON.stringify({
        app_id: oneSignalAppId,
        device_type: deviceType,
        identifier: deviceToken,
        external_user_id: userId,
        tags: {
          email: email,
          user_id: userId,
          platform: deviceType === 1 ? 'android' : 'ios'
        }
      })
    })

    const oneSignalResult = await oneSignalResponse.json()

    if (!oneSignalResponse.ok) {
      console.error('OneSignal registration error:', oneSignalResult)
      return new Response(
        JSON.stringify({ error: 'Failed to register with OneSignal', details: oneSignalResult }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log('User registered with OneSignal:', oneSignalResult)

    return new Response(
      JSON.stringify({ 
        success: true, 
        playerId: oneSignalResult.id 
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error registering user with OneSignal:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})