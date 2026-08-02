// Parses a URL string into a lowercase hostname, tolerating a missing
// scheme (e.g. BASE_URL set to "example.com" instead of "https://example.com").
function toHostname(value) {
    if (!value) return null;
    const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(value) ? value : `https://${value}`;
    try {
        return new URL(withScheme).hostname.toLowerCase();
    } catch {
        return null;
    }
}

// GET /api/gmaps/key — returns the Google Maps JS API key for dynamic script loading.
// Restricted to same-origin requests: the Origin or Referer header must match BASE_URL.
// Without BASE_URL configured the check is skipped (dev mode).
function getGoogleMapsKey(req, res) {
    const key = process.env.GOOGLE_MAPS_API_KEY;
    if (!key) {
        return res.status(503).json({ error: 'Google Maps API key not configured' });
    }

    const allowedHost = toHostname(process.env.BASE_URL);
    if (allowedHost) {
        const originHost  = toHostname(req.headers['origin']);
        const refererHost = toHostname(req.headers['referer']);
        const fromSameOrigin = originHost === allowedHost || refererHost === allowedHost;
        if (!fromSameOrigin) {
            return res.status(403).json({ error: 'Forbidden' });
        }
    }

    res.json({ key });
}

module.exports = { getGoogleMapsKey };
