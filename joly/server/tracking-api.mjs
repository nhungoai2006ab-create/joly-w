import { createServer } from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.TRACKING_API_PORT || 8787);
const DATA_DIR = resolve(__dirname, '../data');
const DATA_FILE = resolve(DATA_DIR, 'tracking-events.json');
const MAX_STORED_EVENTS = 5000;

let writeQueue = Promise.resolve();

function createJsonResponse(res, statusCode, payload) {
    res.writeHead(statusCode, {
        'Content-Type': 'application/json; charset=UTF-8',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-API-Key',
        'Cache-Control': 'no-store'
    });
    res.end(JSON.stringify(payload));
}

async function ensureDataFile() {
    await mkdir(DATA_DIR, { recursive: true });

    if (!existsSync(DATA_FILE)) {
        await writeFile(DATA_FILE, '[]', 'utf8');
    }
}

async function readEvents() {
    await ensureDataFile();

    try {
        const raw = await readFile(DATA_FILE, 'utf8');
        if (!raw || !raw.trim()) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        console.error('[tracking-api] read failed:', error);
        return [];
    }
}

async function writeEvents(events) {
    await ensureDataFile();
    writeQueue = writeQueue.then(() =>
        writeFile(DATA_FILE, JSON.stringify(events.slice(-MAX_STORED_EVENTS), null, 2), 'utf8')
    );
    return writeQueue;
}

function collectRequestBody(req) {
    return new Promise((resolveBody, rejectBody) => {
        let body = '';
        req.on('data', (chunk) => {
            body += chunk.toString();
            if (body.length > 1024 * 1024) {
                rejectBody(new Error('Payload too large'));
                req.destroy();
            }
        });
        req.on('end', () => resolveBody(body));
        req.on('error', rejectBody);
    });
}

function normalizeEvent(payload, req) {
    const now = new Date().toISOString();
    const forwardedFor = req.headers['x-forwarded-for'];
    const clientIp = typeof forwardedFor === 'string'
        ? forwardedFor.split(',')[0].trim()
        : req.socket.remoteAddress || '';

    return {
        id: payload.id || `evt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        site_id: payload.site_id || 'joly-site',
        app_name: payload.app_name || 'Joly',
        event_name: payload.event_name || 'unknown',
        user_id: payload.user_id || '',
        session_id: payload.session_id || '',
        session_start: payload.session_start || now,
        section_id: payload.section_id || payload.current_section || '',
        section_index: Number.isFinite(Number(payload.section_index)) ? Number(payload.section_index) : null,
        section_title: payload.section_title || '',
        depth_percent: Number.isFinite(Number(payload.depth_percent)) ? Number(payload.depth_percent) : null,
        page_title: payload.page_title || '',
        page_path: payload.page_path || '',
        page_url: payload.page_url || '',
        referrer: payload.referrer || '',
        scroll_y: Number.isFinite(Number(payload.scroll_y)) ? Number(payload.scroll_y) : 0,
        document_height: Number.isFinite(Number(payload.document_height)) ? Number(payload.document_height) : 0,
        viewport_height: Number.isFinite(Number(payload.viewport_height)) ? Number(payload.viewport_height) : 0,
        source: payload.source || '',
        metadata: payload.metadata && typeof payload.metadata === 'object' ? payload.metadata : {},
        user_agent: req.headers['user-agent'] || '',
        client_ip: clientIp,
        created_at: payload.timestamp || now,
        received_at: now
    };
}

function getUniqueCount(values) {
    return new Set(values.filter(Boolean)).size;
}

function buildSummary(events) {
    const sortedDesc = [...events].sort((left, right) => new Date(right.created_at) - new Date(left.created_at));
    const latestEvent = sortedDesc[0] || null;
    const recentCutoff = Date.now() - (5 * 60 * 1000);
    const recentEvents = sortedDesc.filter((event) => new Date(event.created_at).getTime() >= recentCutoff);
    const sectionEvents = events.filter((event) => event.event_name === 'section_view' && event.section_id);
    const depthEvents = events.filter((event) => event.event_name === 'scroll_depth' && typeof event.depth_percent === 'number');

    const sectionBreakdownMap = new Map();
    sectionEvents.forEach((event) => {
        const current = sectionBreakdownMap.get(event.section_id) || {
            section_id: event.section_id,
            section_title: event.section_title || '',
            views: 0,
            unique_sessions: new Set()
        };

        current.views += 1;
        if (event.session_id) current.unique_sessions.add(event.session_id);
        if (!current.section_title && event.section_title) current.section_title = event.section_title;
        sectionBreakdownMap.set(event.section_id, current);
    });

    const section_breakdown = Array.from(sectionBreakdownMap.values())
        .map((item) => ({
            section_id: item.section_id,
            section_title: item.section_title,
            views: item.views,
            unique_sessions: item.unique_sessions.size
        }))
        .sort((left, right) => right.views - left.views)
        .slice(0, 8);

    const depth_breakdown = [25, 50, 75, 100].map((depth) => ({
        depth_percent: depth,
        hits: depthEvents.filter((event) => event.depth_percent === depth).length
    }));

    const sectionNames = Array.from(new Set(sectionEvents.map((event) => event.section_id))).slice(0, 10);
    const lastDepthEvent = depthEvents.sort((left, right) => new Date(right.created_at) - new Date(left.created_at))[0] || null;

    return {
        total_events: events.length,
        total_page_views: events.filter((event) => event.event_name === 'page_view').length,
        total_section_views: sectionEvents.length,
        total_scroll_depth_events: depthEvents.length,
        unique_users: getUniqueCount(events.map((event) => event.user_id)),
        unique_sessions: getUniqueCount(events.map((event) => event.session_id)),
        active_sessions_5m: getUniqueCount(recentEvents.map((event) => event.session_id)),
        current_section: latestEvent?.section_id || '',
        current_section_title: latestEvent?.section_title || '',
        sections_viewed: sectionNames,
        last_depth: lastDepthEvent?.depth_percent || 0,
        max_depth: depthEvents.reduce((max, event) => Math.max(max, event.depth_percent || 0), 0),
        last_event_name: latestEvent?.event_name || '',
        last_event_at: latestEvent?.created_at || '',
        last_event_id: latestEvent?.id || '',
        last_scroll_y: latestEvent?.scroll_y || 0,
        api_status: 'live',
        page_path: latestEvent?.page_path || '',
        section_breakdown,
        depth_breakdown,
        updated_at: new Date().toISOString()
    };
}

async function handleCreateEvent(req, res) {
    try {
        const rawBody = await collectRequestBody(req);
        const payload = rawBody ? JSON.parse(rawBody) : {};
        const event = normalizeEvent(payload, req);
        const events = await readEvents();
        events.push(event);
        await writeEvents(events);

        createJsonResponse(res, 201, {
            ok: true,
            id: event.id,
            received_at: event.received_at
        });
    } catch (error) {
        createJsonResponse(res, 400, {
            ok: false,
            message: error.message || 'Invalid payload'
        });
    }
}

async function handleSummary(res) {
    const events = await readEvents();
    createJsonResponse(res, 200, {
        ok: true,
        summary: buildSummary(events)
    });
}

async function handleRecentEvents(url, res) {
    const events = await readEvents();
    const limitParam = Number(url.searchParams.get('limit'));
    const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(limitParam, 100) : 20;

    const recent = [...events]
        .sort((left, right) => new Date(right.created_at) - new Date(left.created_at))
        .slice(0, limit);

    createJsonResponse(res, 200, {
        ok: true,
        events: recent
    });
}

const server = createServer(async (req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host}`);

    if (req.method === 'OPTIONS') {
        createJsonResponse(res, 204, {});
        return;
    }

    if (req.method === 'GET' && url.pathname === '/api/tracking/health') {
        createJsonResponse(res, 200, { ok: true, status: 'healthy' });
        return;
    }

    if (req.method === 'POST' && url.pathname === '/api/tracking/events') {
        await handleCreateEvent(req, res);
        return;
    }

    if (req.method === 'GET' && url.pathname === '/api/tracking/summary') {
        await handleSummary(res);
        return;
    }

    if (req.method === 'GET' && url.pathname === '/api/tracking/events/recent') {
        await handleRecentEvents(url, res);
        return;
    }

    createJsonResponse(res, 404, {
        ok: false,
        message: 'Not found'
    });
});

server.listen(PORT, () => {
    console.log(`[tracking-api] listening on http://localhost:${PORT}`);
});
