import { request } from 'node:http';

const BASE_URL = process.env.TRACKING_API_BASE_URL || 'http://localhost:8787';

const sampleEvents = [
    {
        site_id: 'joly-landing',
        app_name: 'Joly Landing Page',
        event_name: 'page_view',
        user_id: 'user_demo_1',
        session_id: 'sess_demo_1',
        page_title: 'Joly Landing',
        page_path: '/index.html',
        page_url: 'http://localhost:5173/index.html',
        timestamp: new Date(Date.now() - 1000 * 60 * 4).toISOString()
    },
    {
        site_id: 'joly-landing',
        app_name: 'Joly Landing Page',
        event_name: 'section_view',
        user_id: 'user_demo_1',
        session_id: 'sess_demo_1',
        section_id: 'hero',
        section_index: 1,
        section_title: 'Hero',
        page_path: '/index.html',
        page_url: 'http://localhost:5173/index.html',
        scroll_y: 0,
        timestamp: new Date(Date.now() - 1000 * 60 * 3).toISOString()
    },
    {
        site_id: 'joly-landing',
        app_name: 'Joly Landing Page',
        event_name: 'scroll_depth',
        user_id: 'user_demo_1',
        session_id: 'sess_demo_1',
        current_section: 'ai-demo',
        depth_percent: 25,
        page_path: '/index.html',
        page_url: 'http://localhost:5173/index.html',
        scroll_y: 420,
        timestamp: new Date(Date.now() - 1000 * 60 * 2).toISOString()
    },
    {
        site_id: 'joly-landing',
        app_name: 'Joly Landing Page',
        event_name: 'section_view',
        user_id: 'user_demo_2',
        session_id: 'sess_demo_2',
        section_id: 'industries',
        section_index: 3,
        section_title: 'Thiet ke rieng cho doanh nghiep cua ban',
        page_path: '/index.html',
        page_url: 'http://localhost:5173/index.html',
        scroll_y: 980,
        timestamp: new Date(Date.now() - 1000 * 80).toISOString()
    },
    {
        site_id: 'joly-landing',
        app_name: 'Joly Landing Page',
        event_name: 'scroll_depth',
        user_id: 'user_demo_2',
        session_id: 'sess_demo_2',
        current_section: 'social-proof',
        depth_percent: 75,
        page_path: '/index.html',
        page_url: 'http://localhost:5173/index.html',
        scroll_y: 1820,
        timestamp: new Date(Date.now() - 1000 * 40).toISOString()
    }
];

function postEvent(event) {
    return new Promise((resolve, reject) => {
        const body = JSON.stringify(event);
        const url = new URL('/api/tracking/events', BASE_URL);

        const req = request(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(body)
            }
        }, (res) => {
            let responseBody = '';
            res.on('data', (chunk) => {
                responseBody += chunk.toString();
            });
            res.on('end', () => {
                if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
                    resolve(responseBody);
                    return;
                }

                reject(new Error(`HTTP ${res.statusCode}: ${responseBody}`));
            });
        });

        req.on('error', reject);
        req.write(body);
        req.end();
    });
}

for (const event of sampleEvents) {
    await postEvent(event);
}

console.log(`Seeded ${sampleEvents.length} tracking events into ${BASE_URL}`);
