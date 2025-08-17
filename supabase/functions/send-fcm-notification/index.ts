import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface FCMNotificationPayload {
  title: string
  message: string
  topicId?: string
  userIds?: string[]
  sendToAll?: boolean
  deviceTokens?: string[]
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

    const { title, message, topicId, userIds, sendToAll, deviceTokens }: FCMNotificationPayload = await req.json()
    
    const firebaseServiceAccountJson = Deno.env.get('FIREBASE_SERVICE_ACCOUNT_JSON')
    
    if (!firebaseServiceAccountJson) {
      console.error('Firebase service account JSON missing')
      return new Response(
        JSON.stringify({ error: 'Firebase not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const serviceAccount = JSON.parse(firebaseServiceAccountJson)
    
    // Get FCM access token using JWT
    const now = Math.floor(Date.now() / 1000)
    const jwtPayload = {
      iss: serviceAccount.client_email,
      scope: 'https://www.googleapis.com/auth/firebase.messaging',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600
    }

    // Create JWT token
    const header = btoa(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
    const payload = btoa(JSON.stringify(jwtPayload))
    
    // For production, you'd need to properly sign with private key
    // This is a simplified version - consider using a proper JWT library
    
    const accessTokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion: `${header}.${payload}.signature` // Simplified - needs proper signing
      })
    })

    if (!accessTokenResponse.ok) {
      console.error('Failed to get FCM access token')
      return new Response(
        JSON.stringify({ error: 'Failed to authenticate with FCM' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const { access_token } = await accessTokenResponse.json()

    // Send FCM notification
    const fcmMessage = {
      message: {
        notification: {
          title: title,
          body: message
        },
        data: topicId ? { topicId } : {},
        ...(deviceTokens && deviceTokens.length > 0 
          ? { token: deviceTokens[0] } // Send to specific device
          : { topic: 'all_users' }) // Send to topic
      }
    }

    const fcmResponse = await fetch(`https://fcm.googleapis.com/v1/projects/${serviceAccount.project_id}/messages:send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${access_token}`
      },
      body: JSON.stringify(fcmMessage)
    })

    const fcmResult = await fcmResponse.json()

    if (!fcmResponse.ok) {
      console.error('FCM send error:', fcmResult)
      return new Response(
        JSON.stringify({ error: 'Failed to send FCM notification', details: fcmResult }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log('FCM notification sent:', fcmResult)

    return new Response(
      JSON.stringify({ 
        success: true, 
        messageId: fcmResult.name 
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error sending FCM notification:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})