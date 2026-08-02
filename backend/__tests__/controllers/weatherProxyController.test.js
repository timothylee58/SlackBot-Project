const { getGoogleMapsKey } = require('../../controllers/weatherProxyController');

describe('controllers/weatherProxyController', () => {
    let req, res;
    const originalEnv = { ...process.env };

    beforeEach(() => {
        req = { headers: {} };
        res = {
            json: jest.fn(),
            status: jest.fn().mockReturnThis()
        };
        process.env = { ...originalEnv };
        delete process.env.BASE_URL;
        delete process.env.GOOGLE_MAPS_API_KEY;
    });

    afterAll(() => {
        process.env = originalEnv;
    });

    describe('getGoogleMapsKey', () => {
        it('should return 503 when GOOGLE_MAPS_API_KEY is not configured', () => {
            getGoogleMapsKey(req, res);

            expect(res.status).toHaveBeenCalledWith(503);
            expect(res.json).toHaveBeenCalledWith({ error: 'Google Maps API key not configured' });
        });

        it('should return the key when BASE_URL is not set (dev mode, no origin check)', () => {
            process.env.GOOGLE_MAPS_API_KEY = 'test-key';

            getGoogleMapsKey(req, res);

            expect(res.json).toHaveBeenCalledWith({ key: 'test-key' });
        });

        it('should allow the request when Origin matches BASE_URL exactly (with scheme)', () => {
            process.env.GOOGLE_MAPS_API_KEY = 'test-key';
            process.env.BASE_URL = 'https://example.up.railway.app';
            req.headers.origin = 'https://example.up.railway.app';

            getGoogleMapsKey(req, res);

            expect(res.json).toHaveBeenCalledWith({ key: 'test-key' });
        });

        it('should allow the request when BASE_URL is missing its scheme (common misconfiguration)', () => {
            process.env.GOOGLE_MAPS_API_KEY = 'test-key';
            process.env.BASE_URL = 'example.up.railway.app'; // no https:// prefix
            req.headers.origin = 'https://example.up.railway.app';

            getGoogleMapsKey(req, res);

            expect(res.json).toHaveBeenCalledWith({ key: 'test-key' });
        });

        it('should allow the request via Referer when Origin header is absent', () => {
            process.env.GOOGLE_MAPS_API_KEY = 'test-key';
            process.env.BASE_URL = 'https://example.up.railway.app';
            req.headers.referer = 'https://example.up.railway.app/map?lat=1.3&lng=103.8&zoom=10';

            getGoogleMapsKey(req, res);

            expect(res.json).toHaveBeenCalledWith({ key: 'test-key' });
        });

        it('should ignore a trailing slash on BASE_URL', () => {
            process.env.GOOGLE_MAPS_API_KEY = 'test-key';
            process.env.BASE_URL = 'https://example.up.railway.app/';
            req.headers.origin = 'https://example.up.railway.app';

            getGoogleMapsKey(req, res);

            expect(res.json).toHaveBeenCalledWith({ key: 'test-key' });
        });

        it('should return 403 when Origin hostname does not match BASE_URL', () => {
            process.env.GOOGLE_MAPS_API_KEY = 'test-key';
            process.env.BASE_URL = 'https://example.up.railway.app';
            req.headers.origin = 'https://evil.example.com';

            getGoogleMapsKey(req, res);

            expect(res.status).toHaveBeenCalledWith(403);
            expect(res.json).toHaveBeenCalledWith({ error: 'Forbidden' });
        });

        it('should return 403 when neither Origin nor Referer is present', () => {
            process.env.GOOGLE_MAPS_API_KEY = 'test-key';
            process.env.BASE_URL = 'https://example.up.railway.app';

            getGoogleMapsKey(req, res);

            expect(res.status).toHaveBeenCalledWith(403);
        });
    });
});
