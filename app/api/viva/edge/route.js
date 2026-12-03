export const runtime = 'edge';

export async function GET() {
  return Response.json({
    runtime: 'edge',
    demo: 'dependency-free milk availability sample',
    available: true,
  }, { headers: { 'Cache-Control': 'no-store' } });
}
