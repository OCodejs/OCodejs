import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export function GET() {
  return NextResponse.json({
    service: 'ocodejs-web-app-builder',
    status: 'scaffold',
    integrations: {
      morphic: 'not-configured',
      elevenlabs: 'not-configured',
      github: 'not-configured',
      figma: 'not-configured',
      database: 'not-configured',
      auth: 'not-configured',
    },
    productionReady: false,
  }, { status: 200 })
}
