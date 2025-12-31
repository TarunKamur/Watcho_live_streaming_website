// pages/api/proxy-license.js
export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  const { method, query, headers } = req;
  const { url} = query;
  let targetUrl = '';
  if(!!url){
    targetUrl = decodeURIComponent(url);
    console.log(targetUrl);
  }
  // const targetUrl = `https://api.videograph.ai/drm/wv/license?tenant_id=${tenant_id}&content_id=${content_id}`;

  // Set CORS headers
  const allowedOrigins = ['https://chaupal-testweb.revlet.net', 'http://localhost:3000'];
  const origin = headers.origin && allowedOrigins.includes(headers.origin) ? headers.origin : allowedOrigins[0];
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');

  // Handle preflight OPTIONS request
  if (method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Handle GET and POST requests
  if (method === 'GET' || method === 'POST') {
    // Read raw body for POST requests
    let body;
    if (method === 'POST') {
      body = await new Promise((resolve, reject) => {
        const chunks = [];
        req.on('data', chunk => chunks.push(chunk));
        req.on('end', () => resolve(Buffer.concat(chunks)));
        req.on('error', reject);
      });
      console.log('Received POST body length:', body.length);
    }

    try {
      const fetchOptions = {
        method: method,
        headers: {
          'Authorization': headers.authorization || '',
          'Content-Type': method === 'POST' ? 'application/octet-stream' : 'application/json',
        },
      };

      // Include body for POST requests
      if (method === 'POST') {
        fetchOptions.body = body;
      }

      console.log('Fetching:', targetUrl, 'Method:', method, 'Headers:', fetchOptions.headers);

      const response = await fetch(targetUrl, fetchOptions);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Videograph response status:', response.status, response.statusText, 'Details:', errorText);
        return res.status(response.status).json({
          error: `Failed to fetch license: ${response.statusText}`,
          details: errorText,
        });
      }

      const data = await response.arrayBuffer();
      console.log('Response data length:', data.byteLength);

      res.setHeader('Content-Type', 'application/octet-stream');
      return res.status(response.status).send(Buffer.from(data));
    } catch (error) {
      console.error('Proxy error:', error.message);
      return res.status(500).json({ error: 'Internal server error', details: error.message });
    }
  }

  // Handle unsupported methods
  return res.status(405).json({ error: 'Method not allowed' });
}