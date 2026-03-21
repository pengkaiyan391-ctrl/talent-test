// 数据统计API
export async function POST(request) {
  const body = await request.json();
  const { talentType, talentName } = body;
  
  const record = {
    id: Date.now(),
    talentType,
    talentName,
    timestamp: new Date().toISOString()
  };

  try {
    const { KV } = await import('@vercel/kv');
    const kv = new KV({ restApiUrl: process.env.KV_REST_API_URL, restApiToken: process.env.KV_REST_API_TOKEN });
    await kv.set('test:' + record.id, JSON.stringify(record));
    const statsKey = 'test-stats:talent-v1';
    const existing = await kv.get(statsKey);
    const stats = existing ? JSON.parse(existing) : { total: 0, types: {} };
    stats.total++;
    stats.types[talentType] = (stats.types[talentType] || 0) + 1;
    await kv.set(statsKey, JSON.stringify(stats));
  } catch (e) {
    if (!global.testData) global.testData = [];
    global.testData.push(record);
    if (!global.testStats) global.testStats = { total: 0, types: {} };
    global.testStats.total++;
    global.testStats.types[talentType] = (global.testStats.types[talentType] || 0) + 1;
  }

  return Response.json({ success: true });
}

export async function GET(request) {
  let stats = { total: 0, types: {} };
  try {
    const { KV } = await import('@vercel/kv');
    const kv = new KV({ restApiUrl: process.env.KV_REST_API_URL, restApiToken: process.env.KV_REST_API_TOKEN });
    const data = await kv.get('test-stats:talent-v1');
    if (data) stats = JSON.parse(data);
  } catch (e) {
    stats = global.testStats || { total: 0, types: {} };
  }
  return Response.json(stats);
}
