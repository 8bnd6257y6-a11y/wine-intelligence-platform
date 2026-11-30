import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    ok: true,
    demo: process.env.DEMO_EXPORT === '1',
    ts: 'build-time', // statico in demo: niente new Date() (rompe l'export)
  });
}
