// 测试结果提交API
// 存储到Vercel KV (Redis)

export const runtime = 'edge';

export async function POST(request) {
  try {
    const body = await request.json();
    const { scores, talentType, talentName, testId } = body;
    
    // 验证必要字段
    if (!scores || !talentType) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // 生成唯一ID
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    // 准备存储的数据
    const record = {
      id,
      testId: testId || 'talent-v1',
      talentType,
      talentName: talentName || '',
      scores,
      timestamp: new Date().toISOString(),
      userAgent: request.headers.get('user-agent') || ''
    };

    // 尝试存储到KV，如果不可用则使用内存存储
    let kv;
    try {
      const { KV } = await import('@vercel/kv');
      kv = new KV({ restApiUrl: process.env.KV_REST_API_URL, restApiToken: process.env.KV_REST_API_TOKEN });
      
      // 存储记录
      await kv.set(`test:${id}`, JSON.stringify(record));
      
      // 更新索引
      const indexKey = `test-index:${testId || 'talent-v1'}`;
      const existingIndex = await kv.get(indexKey);
      const index = existingIndex ? JSON.parse(existingIndex) : [];
      index.unshift(id);
      // 只保留最近1000条
      const trimmedIndex = index.slice(0, 1000);
      await kv.set(indexKey, JSON.stringify(trimmedIndex));
      
      // 更新统计
      const statsKey = `test-stats:${testId || 'talent-v1'}`;
      const existingStats = await kv.get(statsKey);
      const stats = existingStats ? JSON.parse(existingStats) : { total: 0, types: {} };
      stats.total = (stats.total || 0) + 1;
      stats.types[talentType] = (stats.types[talentType] || 0) + 1;
      await kv.set(statsKey, JSON.stringify(stats));
      
    } catch (e) {
      // KV不可用，使用内存存储（仅演示）
      console.log('KV not available, using memory store:', e.message);
      if (!global.testResults) global.testResults = [];
      global.testResults.push(record);
      if (!global.testStats) global.testStats = { total: 0, types: {} };
      global.testStats.total++;
      global.testStats.types[talentType] = (global.testStats.types[talentType] || 0) + 1;
    }

    return Response.json({ 
      success: true, 
      id,
      message: 'Result submitted successfully'
    });
    
  } catch (error) {
    console.error('Submit error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

// 获取统计数据
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');
  
  try {
    let stats = { total: 0, types: {} };
    let results = [];
    
    try {
      const { KV } = await import('@vercel/kv');
      const kv = new KV({ restApiUrl: process.env.KV_REST_API_URL, restApiToken: process.env.KV_REST_API_TOKEN });
      
      const statsKey = `test-stats:${type || 'talent-v1'}`;
      const statsData = await kv.get(statsKey);
      if (statsData) stats = JSON.parse(statsData);
      
      if (type === 'results') {
        const indexKey = 'test-index:talent-v1';
        const indexData = await kv.get(indexKey);
        if (indexData) {
          const ids = JSON.parse(indexData);
          for (const id of ids.slice(0, 100)) {
            const record = await kv.get(`test:${id}`);
            if (record) results.push(JSON.parse(record));
          }
        }
      }
    } catch (e) {
      // 使用内存数据
      stats = global.testStats || { total: 0, types: {} };
      results = global.testResults || [];
    }

    if (type === 'results') {
      return Response.json({ results: results.slice(0, 100) });
    }
    
    return Response.json(stats);
    
  } catch (error) {
    console.error('Stats error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
