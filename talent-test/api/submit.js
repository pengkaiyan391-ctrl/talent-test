export async function POST(request) {
  const body = await request.json();
  const { talentType, talentName } = body;
  
  const stats = {
    total: 1,
    types: {}
  };
  stats.types[talentType] = 1;

  return Response.json({ success: true, stats: stats });
}

export async function GET(request) {
  return Response.json({ total: 1, types: {} });
}
