import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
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

    const oneSignalAppId = Deno.env.get('ONESIGNAL_APP_ID')
    const oneSignalApiKey = Deno.env.get('ONESIGNAL_API_KEY')

    if (!oneSignalAppId || !oneSignalApiKey) {
      console.error('OneSignal credentials missing')
      return new Response(
        JSON.stringify({ error: 'OneSignal not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Get topics that are due for review today
    const { data: dueTopics, error } = await supabaseClient
      .from('topics')
      .select(`
        id,
        title,
        user_id,
        next_review_date,
        review_count,
        profiles!inner(username)
      `)
      .eq('next_review_date', new Date().toISOString().split('T')[0])

    if (error) {
      console.error('Error fetching due topics:', error)
      return new Response(
        JSON.stringify({ error: 'Failed to fetch topics' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log(`Found ${dueTopics?.length || 0} topics due for review today`)

    if (!dueTopics || dueTopics.length === 0) {
      return new Response(
        JSON.stringify({ message: 'No topics due for review today', count: 0 }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Group topics by user to send personalized notifications
    const userTopics = dueTopics.reduce((acc: any, topic) => {
      if (!acc[topic.user_id]) {
        acc[topic.user_id] = []
      }
      acc[topic.user_id].push(topic)
      return acc
    }, {})

    const notificationPromises = Object.entries(userTopics).map(async ([userId, topics]: [string, any]) => {
      const topicTitles = topics.map((t: any) => t.title).join(', ')
      const isMultiple = topics.length > 1
      
      const title = isMultiple 
        ? `${topics.length} Topics Ready for Review! 🧠`
        : `Time to Review: ${topics[0].title} 📚`
      
      const message = isMultiple
        ? `Your spaced repetition reminders are ready: ${topicTitles.substring(0, 100)}${topicTitles.length > 100 ? '...' : ''}. Keep your streak alive! 🔥`
        : `Your spaced repetition reminder for "${topics[0].title}" is ready. Review now to maintain your streak! 🔥`

      const notificationPayload = {
        app_id: oneSignalAppId,
        headings: { en: title },
        contents: { en: message },
        include_external_user_ids: [userId],
        data: {
          type: 'review_reminder',
          topicIds: topics.map((t: any) => t.id),
          url: '/?tab=today'
        },
        web_url: 'https://18b542ad-c01f-45f7-aa22-e3aeccc8864f.lovableproject.com/?tab=today',
        chrome_web_icon: 'https://via.placeholder.com/256x256?text=📚',
        android_accent_color: 'FF6B73',
        ios_badgeType: 'Increase',
        ios_badgeCount: topics.length
      }

      try {
        const response = await fetch('https://onesignal.com/api/v1/notifications', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Basic ${oneSignalApiKey}`
          },
          body: JSON.stringify(notificationPayload)
        })

        const result = await response.json()
        console.log(`Notification sent to user ${userId}:`, result)
        return { userId, success: response.ok, result }
      } catch (error) {
        console.error(`Failed to send notification to user ${userId}:`, error)
        return { userId, success: false, error: error.message }
      }
    })

    const results = await Promise.all(notificationPromises)
    const successful = results.filter(r => r.success).length
    const failed = results.filter(r => !r.success).length

    console.log(`Notification summary: ${successful} sent, ${failed} failed`)

    return new Response(
      JSON.stringify({ 
        message: 'Review reminders processed',
        totalTopics: dueTopics.length,
        notificationsSent: successful,
        notificationsFailed: failed,
        results
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error processing review reminders:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})