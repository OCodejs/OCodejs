import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export function GET() {
  return NextResponse.json({
    service: 'ocodejs-web-app-builder',
    status: 'workspace-api-implemented-unverified',
    capabilities: { workspaceApi: 'implemented-unverified', databaseConfigured: Boolean(process.env.DATABASE_URL) },
    integrations: {
      morphic: 'not-configured',
      elevenlabs: 'not-configured',
      github: 'not-configured',
      figma: 'not-configured',
      database: process.env.DATABASE_URL ? 'configured-not-verified' : 'not-configured',
      auth: 'internal-hmac-gateway-only',
    },
    productionReady: false,
  }, { status: 200 })
}
