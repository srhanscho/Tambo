export function GET() {
  return Response.json({ trustless: !!process.env.TRUSTLESS_WORK_API_KEY });
}
