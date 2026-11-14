const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT = 30;
const visitors = new Map();

function allowed(request) {
  const forwarded = request.headers['x-forwarded-for'];
  const ip = (Array.isArray(forwarded) ? forwarded[0] : forwarded || 'anonymous').split(',')[0].trim();
  const now = Date.now();
  const recent = (visitors.get(ip) || []).filter((time) => now - time < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) return false;
  recent.push(now);
  visitors.set(ip, recent);
  return true;
}

async function handler(request, response) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return response.status(405).json({ error: { message: 'Method not allowed.' } });
  }
  if (!allowed(request)) return response.status(429).json({ error: { message: 'Too many requests. Please try again shortly.' } });

  const city = typeof request.query.city === 'string' ? request.query.city.trim() : '';
  if (!city || city.length > 100 || !/^[\p{L}\p{N}\s,.'-]+$/u.test(city)) {
    return response.status(400).json({ error: { message: 'Enter a valid city name.' } });
  }
  if (!process.env.WEATHERAPI_KEY) {
    return response.status(500).json({ error: { message: 'Weather service is not configured.' } });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8_000);
  try {
    const upstream = await fetch(`https://api.weatherapi.com/v1/current.json?key=${encodeURIComponent(process.env.WEATHERAPI_KEY)}&q=${encodeURIComponent(city)}&aqi=no`, { signal: controller.signal });
    const body = await upstream.text();
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('Content-Type', 'application/json; charset=utf-8');
    return response.status(upstream.status).send(body);
  } catch (error) {
    const message = error.name === 'AbortError' ? 'The weather service took too long to respond.' : 'Unable to reach the weather service.';
    return response.status(503).json({ error: { message } });
  } finally {
    clearTimeout(timer);
  }
}

module.exports = handler;
