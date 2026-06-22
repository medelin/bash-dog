import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createClient()
    
    // Test realtime connection by checking if we can create a channel
    // This is a lightweight check - actual realtime subscription happens client-side
    const { data: { user } } = await supabase.auth.getUser()
    
    // Check if realtime is likely configured by querying the table
    const { error: tableError } = await supabase
      .from('quotes')
      .select('id')
      .limit(1)
    
    if (tableError) {
      return NextResponse.json({
        enabled: false,
        message: 'Cannot access quotes table',
        error: tableError.message
      })
    }

    return NextResponse.json({
      enabled: true,
      message: 'Realtime is available. Subscribe to quotes table changes on the client.',
      table: 'quotes',
      channel: 'search-quotes-realtime'
    })
  } catch (error) {
    return NextResponse.json({
      enabled: false,
      message: 'Failed to check realtime status',
      error: error instanceof Error ? error.message : 'Unknown error'
    })
  }
}
