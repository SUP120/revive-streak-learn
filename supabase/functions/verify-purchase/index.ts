import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface VerifyPurchasePayload {
  purchaseToken: string
  productId: string
  userId: string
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

    const { purchaseToken, productId, userId }: VerifyPurchasePayload = await req.json()
    
    if (!purchaseToken || !productId || !userId) {
      return new Response(
        JSON.stringify({ error: 'Missing required parameters' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log('Verifying purchase:', { productId, userId })

    // Verify purchase with Google Play Billing
    const googlePlayKey = Deno.env.get('GOOGLE_PLAY_SERVICE_ACCOUNT_KEY')
    
    if (!googlePlayKey) {
      console.error('Google Play service account key not configured')
      return new Response(
        JSON.stringify({ error: 'Google Play billing not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Parse the service account key
    const serviceAccount = JSON.parse(googlePlayKey)
    
    // Create JWT for Google Play API authentication
    const now = Math.floor(Date.now() / 1000)
    const jwt = await createJWT({
      iss: serviceAccount.client_email,
      scope: 'https://www.googleapis.com/auth/androidpublisher',
      aud: 'https://oauth2.googleapis.com/token',
      exp: now + 3600,
      iat: now
    }, serviceAccount.private_key)

    // Get access token
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`
    })

    const tokenData = await tokenResponse.json()
    
    if (!tokenResponse.ok) {
      console.error('Failed to get access token:', tokenData)
      return new Response(
        JSON.stringify({ error: 'Failed to authenticate with Google Play' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Verify the purchase with Google Play API
    const packageName = Deno.env.get('ANDROID_PACKAGE_NAME') || 'your.app.package'
    const verifyUrl = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${packageName}/purchases/subscriptions/${productId}/tokens/${purchaseToken}`
    
    const verifyResponse = await fetch(verifyUrl, {
      headers: {
        'Authorization': `Bearer ${tokenData.access_token}`,
        'Content-Type': 'application/json'
      }
    })

    const purchaseData = await verifyResponse.json()
    
    if (!verifyResponse.ok) {
      console.error('Purchase verification failed:', purchaseData)
      return new Response(
        JSON.stringify({ error: 'Purchase verification failed' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log('Purchase verified successfully:', purchaseData)

    // Check if purchase is valid and active
    const isValid = purchaseData.purchaseState === 1 && // Purchased
                   purchaseData.paymentState === 1     // Payment received

    if (!isValid) {
      return new Response(
        JSON.stringify({ error: 'Purchase not valid or payment pending' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Calculate subscription end date
    const expiryTimeMillis = parseInt(purchaseData.expiryTimeMillis)
    const expiresAt = new Date(expiryTimeMillis).toISOString()

    // Update user's subscription status in database
    const { error: updateError } = await supabaseClient
      .from('profiles')
      .update({
        subscription_active: true,
        subscription_expires_at: expiresAt,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', userId)

    if (updateError) {
      console.error('Error updating subscription status:', updateError)
      return new Response(
        JSON.stringify({ error: 'Failed to update subscription status' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log('Subscription activated for user:', userId)

    return new Response(
      JSON.stringify({ 
        success: true,
        subscription_active: true,
        expires_at: expiresAt
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error verifying purchase:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})

// Helper function to create JWT
async function createJWT(payload: any, privateKey: string): Promise<string> {
  const header = {
    alg: 'RS256',
    typ: 'JWT'
  }

  const encodedHeader = btoa(JSON.stringify(header)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
  const encodedPayload = btoa(JSON.stringify(payload)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')

  const data = `${encodedHeader}.${encodedPayload}`
  
  // Import the private key
  const keyData = privateKey
    .replace('-----BEGIN PRIVATE KEY-----', '')
    .replace('-----END PRIVATE KEY-----', '')
    .replace(/\s/g, '')
  
  const binaryKey = Uint8Array.from(atob(keyData), c => c.charCodeAt(0))
  
  const cryptoKey = await crypto.subtle.importKey(
    'pkcs8',
    binaryKey,
    {
      name: 'RSASSA-PKCS1-v1_5',
      hash: 'SHA-256'
    },
    false,
    ['sign']
  )

  const signature = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    cryptoKey,
    new TextEncoder().encode(data)
  )

  const encodedSignature = btoa(String.fromCharCode(...new Uint8Array(signature)))
    .replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')

  return `${data}.${encodedSignature}`
}