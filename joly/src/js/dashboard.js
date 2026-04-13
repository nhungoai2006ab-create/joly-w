/**
 * Joly Advanced Analytics Suite - JS Overhaul
 * - 11 Specialized View Renderers
 * - SPA View Switcher
 * - Real-time Data Simulation
 */

/** 
 * Session & User Tracking Initialization
 */
const USER_ID = getOrCreateUserID();
let sessionViewCount = 0;
const SESSION_START = new Date().toISOString();
const DEFAULT_TRACKING_CONFIG = {
    enabled: true,
    apiBaseUrl: '/api',
    mirrorEndpoint: '',
    method: 'POST',
    timeoutMs: 8000,
    siteId: 'joly-dashboard',
    appName: 'Joly Analytics Suite',
    headers: {},
    auth: {
        type: 'none',
        header: 'Authorization',
        prefix: 'Bearer',
        token: ''
    }
};
const TRACKING_CONFIG = getTrackingConfig();
const trackingState = {
    lastStatus: 'idle',
    lastError: '',
    lastEventType: '',
    lastResponseCode: '',
    lastResponseId: '',
    lastSentAt: '',
    lastPayload: null
};
const siteTrackingState = {
    lastSeenEventId: '',
    summary: null,
    events: [],
    lastFetchError: '',
    pollInterval: null
};

function getOrCreateUserID() {
    let id = localStorage.getItem('joly_user_id');
    if (!id) {
        id = 'u_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('joly_user_id', id);
    }
    return id;
}

function getTrackingConfig() {
    const rawConfig = window.JOLY_TRACKING_CONFIG || {};
    const rawAuth = rawConfig.auth || {};
    const timeoutMs = Number(rawConfig.timeoutMs);
    const authType = typeof rawAuth.type === 'string' ? rawAuth.type.toLowerCase() : DEFAULT_TRACKING_CONFIG.auth.type;
    const safeAuthType = ['none', 'bearer', 'api-key'].includes(authType) ? authType : 'none';

    return {
        enabled: rawConfig.enabled !== false,
        apiBaseUrl: typeof rawConfig.apiBaseUrl === 'string' && rawConfig.apiBaseUrl.trim()
            ? rawConfig.apiBaseUrl.trim().replace(/\/$/, '')
            : DEFAULT_TRACKING_CONFIG.apiBaseUrl,
        mirrorEndpoint: typeof rawConfig.mirrorEndpoint === 'string' ? rawConfig.mirrorEndpoint.trim() : DEFAULT_TRACKING_CONFIG.mirrorEndpoint,
        method: typeof rawConfig.method === 'string' ? rawConfig.method.toUpperCase() : DEFAULT_TRACKING_CONFIG.method,
        timeoutMs: Number.isFinite(timeoutMs) && timeoutMs > 0 ? timeoutMs : DEFAULT_TRACKING_CONFIG.timeoutMs,
        siteId: typeof rawConfig.siteId === 'string' && rawConfig.siteId.trim() ? rawConfig.siteId.trim() : DEFAULT_TRACKING_CONFIG.siteId,
        appName: typeof rawConfig.appName === 'string' && rawConfig.appName.trim() ? rawConfig.appName.trim() : DEFAULT_TRACKING_CONFIG.appName,
        headers: rawConfig.headers && typeof rawConfig.headers === 'object' ? rawConfig.headers : {},
        auth: {
            type: safeAuthType,
            header: typeof rawAuth.header === 'string' && rawAuth.header.trim()
                ? rawAuth.header.trim()
                : (safeAuthType === 'api-key' ? 'X-API-Key' : 'Authorization'),
            prefix: typeof rawAuth.prefix === 'string' && rawAuth.prefix.trim() ? rawAuth.prefix.trim() : DEFAULT_TRACKING_CONFIG.auth.prefix,
            token: typeof rawAuth.token === 'string' ? rawAuth.token.trim() : DEFAULT_TRACKING_CONFIG.auth.token
        }
    };
}

function isTrackingReady() {
    return TRACKING_CONFIG.enabled && Boolean(TRACKING_CONFIG.apiBaseUrl);
}

function getDashboardTrackingEndpoint() {
    return `${TRACKING_CONFIG.apiBaseUrl}/tracking/events`;
}

function getDashboardSummaryEndpoint() {
    return `${TRACKING_CONFIG.apiBaseUrl}/tracking/summary`;
}

function getDashboardRecentEventsEndpoint(limit = 20) {
    return `${TRACKING_CONFIG.apiBaseUrl}/tracking/events/recent?limit=${limit}`;
}

function buildTrackingHeaders() {
    const headers = {
        'Content-Type': 'application/json; charset=UTF-8',
        ...TRACKING_CONFIG.headers
    };

    if (TRACKING_CONFIG.auth.token) {
        if (TRACKING_CONFIG.auth.type === 'bearer') {
            headers[TRACKING_CONFIG.auth.header] = `${TRACKING_CONFIG.auth.prefix} ${TRACKING_CONFIG.auth.token}`;
        }

        if (TRACKING_CONFIG.auth.type === 'api-key') {
            headers[TRACKING_CONFIG.auth.header] = TRACKING_CONFIG.auth.token;
        }
    }

    return headers;
}

function maskTrackingToken(token) {
    if (!token) return '';
    if (token.length <= 8) return '********';
    return `${token.slice(0, 4)}...${token.slice(-4)}`;
}

function getTrackingAuthLabel() {
    if (TRACKING_CONFIG.auth.type === 'none') return 'None';
    if (!TRACKING_CONFIG.auth.token) return `${TRACKING_CONFIG.auth.type} (missing token)`;
    return `${TRACKING_CONFIG.auth.type} (${TRACKING_CONFIG.auth.header}: ${maskTrackingToken(TRACKING_CONFIG.auth.token)})`;
}

function getTrackingEndpointLabel() {
    return TRACKING_CONFIG.apiBaseUrl ? getDashboardTrackingEndpoint() : 'Set window.JOLY_TRACKING_CONFIG.apiBaseUrl in dashboard.html';
}

function getTrackingModeLabel() {
    if (!TRACKING_CONFIG.enabled) return 'Disabled';
    if (!TRACKING_CONFIG.apiBaseUrl) return 'Missing apiBaseUrl';
    return 'Ready';
}

function getTrackingStatusMeta() {
    if (!TRACKING_CONFIG.enabled) return { color: '#6B7280', label: 'Disabled' };
    if (!TRACKING_CONFIG.apiBaseUrl) return { color: '#F59E0B', label: 'Missing apiBaseUrl' };

    switch (trackingState.lastStatus) {
        case 'sending':
            return { color: '#10B981', label: 'Sending' };
        case 'success':
            return { color: '#10B981', label: 'Connected' };
        case 'error':
            return { color: '#EF4444', label: 'Error' };
        default:
            return { color: '#6366F1', label: 'Ready' };
    }
}

function getTrackingPreviewPayload(viewId = 'tracking', eventName = 'view_render') {
    return {
        site_id: TRACKING_CONFIG.siteId,
        app_name: TRACKING_CONFIG.appName,
        event_name: eventName,
        user_id: USER_ID,
        view_current: viewId,
        view_count: sessionViewCount,
        session_start: SESSION_START,
        performance_ms: '0.00',
        timestamp: new Date().toISOString()
    };
}

function formatTrackingTime(value) {
    if (!value) return 'Never';

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Never';

    return date.toLocaleString('en-GB', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });
}

function getTrackingSnippet() {
    const snippetConfig = {
        enabled: TRACKING_CONFIG.enabled,
        apiBaseUrl: TRACKING_CONFIG.apiBaseUrl || 'https://your-domain.com/api',
        mirrorEndpoint: TRACKING_CONFIG.mirrorEndpoint || 'https://postman-echo.com/post',
        method: TRACKING_CONFIG.method,
        timeoutMs: TRACKING_CONFIG.timeoutMs,
        siteId: TRACKING_CONFIG.siteId,
        appName: TRACKING_CONFIG.appName,
        headers: TRACKING_CONFIG.headers,
        auth: {
            type: TRACKING_CONFIG.auth.type,
            header: TRACKING_CONFIG.auth.header,
            prefix: TRACKING_CONFIG.auth.prefix,
            token: TRACKING_CONFIG.auth.token ? maskTrackingToken(TRACKING_CONFIG.auth.token) : ''
        }
    };

    return `<script>
window.JOLY_TRACKING_CONFIG = ${JSON.stringify(snippetConfig, null, 4)};
</script>`;
}

function refreshTrackingUI() {
    const statusMeta = getTrackingStatusMeta();
    const trackingApiDot = document.getElementById('tracking-api-dot');
    if (trackingApiDot) trackingApiDot.style.background = statusMeta.color;

    const trackingApiState = document.getElementById('tracking-api-state');
    if (trackingApiState) trackingApiState.innerText = statusMeta.label;

    const trackingApiEndpoint = document.getElementById('tracking-api-endpoint');
    if (trackingApiEndpoint) trackingApiEndpoint.innerText = getTrackingEndpointLabel();

    const trackingApiMethod = document.getElementById('tracking-api-method');
    if (trackingApiMethod) trackingApiMethod.innerText = TRACKING_CONFIG.method;

    const trackingApiAuth = document.getElementById('tracking-api-auth');
    if (trackingApiAuth) trackingApiAuth.innerText = getTrackingAuthLabel();

    const trackingLastEvent = document.getElementById('tracking-last-event');
    if (trackingLastEvent) trackingLastEvent.innerText = trackingState.lastEventType || 'None yet';

    const trackingLastSync = document.getElementById('tracking-last-sync');
    if (trackingLastSync) trackingLastSync.innerText = formatTrackingTime(trackingState.lastSentAt);

    const trackingResponseCode = document.getElementById('tracking-response-code');
    if (trackingResponseCode) {
        trackingResponseCode.innerText = trackingState.lastResponseCode
            ? `HTTP ${trackingState.lastResponseCode}${trackingState.lastResponseId ? ` / ID ${trackingState.lastResponseId}` : ''}`
            : '-';
    }

    const trackingErrorMessage = document.getElementById('tracking-error-message');
    if (trackingErrorMessage) trackingErrorMessage.innerText = trackingState.lastError || '-';

    const trackingPayloadPreview = document.getElementById('tracking-payload-preview');
    if (trackingPayloadPreview) {
        trackingPayloadPreview.textContent = JSON.stringify(
            trackingState.lastPayload || getTrackingPreviewPayload(),
            null,
            2
        );
    }

    const trackingSnippet = document.getElementById('tracking-snippet');
    if (trackingSnippet) trackingSnippet.textContent = getTrackingSnippet();
}

function getEmptySiteTrackingSummary() {
    return {
        current_section: '',
        current_section_title: '',
        sections_viewed: [],
        section_breakdown: [],
        last_depth: 0,
        max_depth: 0,
        last_event_name: '',
        last_event_at: '',
        last_event_id: '',
        last_scroll_y: 0,
        total_events: 0,
        total_page_views: 0,
        total_section_views: 0,
        total_scroll_depth_events: 0,
        unique_users: 0,
        unique_sessions: 0,
        active_sessions_5m: 0,
        api_status: TRACKING_CONFIG.enabled ? 'connecting' : 'disabled',
        page_path: '',
        updated_at: ''
    };
}

function renderSectionBreakdown(items) {
    if (!items.length) {
        return '<div class="tracking-event-empty">Chua co du lieu section_view. Mo index.html roi scroll qua cac section de tao du lieu.</div>';
    }

    const maxViews = items.reduce((max, item) => Math.max(max, item.views || 0), 0) || 1;

    return items.slice(0, 8).map((item) => {
        const width = Math.max(8, Math.round(((item.views || 0) / maxViews) * 100));
        const label = item.section_title ? `${item.section_title} (${item.section_id})` : item.section_id;

        return `
            <div class="tracking-section-item">
                <div class="tracking-section-row">
                    <strong>${label || 'unknown-section'}</strong>
                    <span>${item.views || 0} views</span>
                </div>
                <div class="tracking-section-row">
                    <span>${item.unique_sessions || 0} unique sessions</span>
                    <span>${item.section_id || '-'}</span>
                </div>
                <div class="tracking-section-bar">
                    <div class="tracking-section-fill" style="width: ${width}%;"></div>
                </div>
            </div>
        `;
    }).join('');
}

function renderSiteTrackingEvents(events) {
    if (!events.length) {
        if (siteTrackingState.lastFetchError) {
            return `<div class="tracking-event-empty">API error: ${siteTrackingState.lastFetchError}</div>`;
        }

        return '<div class="tracking-event-empty">No events yet. Open <code>index.html</code> and start scrolling to generate traffic.</div>';
    }

    return events.slice(0, 8).map((event) => {
        const meta = [];
        if (event.section_id) meta.push(event.section_id);
        if (typeof event.depth_percent === 'number') meta.push(`${event.depth_percent}%`);
        if (typeof event.scroll_y === 'number') meta.push(`Y ${event.scroll_y}`);

        return `
            <div class="tracking-event-item">
                <div class="tracking-event-row">
                    <strong>${event.event_name}</strong>
                    <span>${formatTrackingTime(event.created_at || event.captured_at)}</span>
                </div>
                <div class="tracking-event-row">
                    <span>${meta.join(' · ') || '-'}</span>
                    <span class="tracking-status-chip">${event.transport_status || 'stored'}</span>
                </div>
            </div>
        `;
    }).join('');
}

function refreshSiteTrackingUI() {
    const snapshot = siteTrackingState.summary || getEmptySiteTrackingSummary();
    const events = siteTrackingState.events || [];

    const activeSessionsEl = document.getElementById('site-active-sessions');
    if (activeSessionsEl) activeSessionsEl.innerText = String(snapshot.active_sessions_5m || 0);

    const uniqueSessionsEl = document.getElementById('site-unique-sessions');
    if (uniqueSessionsEl) uniqueSessionsEl.innerText = String(snapshot.unique_sessions || 0);

    const uniqueUsersEl = document.getElementById('site-unique-users');
    if (uniqueUsersEl) uniqueUsersEl.innerText = String(snapshot.unique_users || 0);

    const currentSectionEl = document.getElementById('site-current-section');
    if (currentSectionEl) currentSectionEl.innerText = snapshot.current_section || '-';

    const currentTitleEl = document.getElementById('site-current-title');
    if (currentTitleEl) currentTitleEl.innerText = snapshot.current_section_title || '-';

    const sectionsViewedEl = document.getElementById('site-sections-viewed');
    if (sectionsViewedEl) sectionsViewedEl.innerText = snapshot.sections_viewed.length ? snapshot.sections_viewed.join(', ') : '-';

    const maxDepthEl = document.getElementById('site-max-depth');
    if (maxDepthEl) maxDepthEl.innerText = `${snapshot.max_depth || 0}%`;

    const lastDepthEl = document.getElementById('site-last-depth');
    if (lastDepthEl) lastDepthEl.innerText = `${snapshot.last_depth || 0}%`;

    const lastEventEl = document.getElementById('site-last-event');
    if (lastEventEl) lastEventEl.innerText = snapshot.last_event_name || '-';

    const totalEventsEl = document.getElementById('site-total-events');
    if (totalEventsEl) totalEventsEl.innerText = String(snapshot.total_events || 0);

    const lastUpdatedEl = document.getElementById('site-last-updated');
    if (lastUpdatedEl) lastUpdatedEl.innerText = formatTrackingTime(snapshot.last_event_at);

    const transportEl = document.getElementById('site-api-status');
    if (transportEl) transportEl.innerText = snapshot.api_status || '-';

    const pagePathEl = document.getElementById('site-page-path');
    if (pagePathEl) pagePathEl.innerText = snapshot.page_path || '-';

    const eventListEl = document.getElementById('site-tracking-events');
    if (eventListEl) eventListEl.innerHTML = renderSiteTrackingEvents(events);

    const sectionBreakdownEl = document.getElementById('site-section-breakdown');
    if (sectionBreakdownEl) sectionBreakdownEl.innerHTML = renderSectionBreakdown(snapshot.section_breakdown || []);
}

async function fetchJson(url) {
    const response = await fetch(url, {
        headers: buildTrackingHeaders()
    });

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    return response.json();
}

async function fetchSiteTrackingData() {
    if (!TRACKING_CONFIG.enabled || !TRACKING_CONFIG.apiBaseUrl) {
        siteTrackingState.summary = {
            ...getEmptySiteTrackingSummary(),
            api_status: 'missing apiBaseUrl'
        };
        siteTrackingState.events = [];
        refreshSiteTrackingUI();
        return;
    }

    try {
        const [summaryResponse, recentResponse] = await Promise.all([
            fetchJson(getDashboardSummaryEndpoint()),
            fetchJson(getDashboardRecentEventsEndpoint(20))
        ]);

        siteTrackingState.summary = summaryResponse.summary || getEmptySiteTrackingSummary();
        siteTrackingState.events = recentResponse.events || [];
        siteTrackingState.lastFetchError = '';

        const latestEvent = siteTrackingState.events[0];
        if (latestEvent && latestEvent.id !== siteTrackingState.lastSeenEventId) {
            siteTrackingState.lastSeenEventId = latestEvent.id;
            pushToTelemetryLog(`<b>Site Event</b>: ${latestEvent.event_name}${latestEvent.section_id ? ` (${latestEvent.section_id})` : ''}`);
        }
    } catch (error) {
        siteTrackingState.lastFetchError = error.message;
        siteTrackingState.summary = {
            ...getEmptySiteTrackingSummary(),
            api_status: 'error'
        };
        siteTrackingState.events = [];
    }

    refreshSiteTrackingUI();
}

let activeCharts = [];
let telemetryInterval;
let heatmapInterval;

document.addEventListener('DOMContentLoaded', () => {
    console.log('Joly Analytics Suite Initialized. User:', USER_ID);
    initApp();
    fetchSiteTrackingData();
    siteTrackingState.pollInterval = window.setInterval(fetchSiteTrackingData, 4000);
});

function initApp() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const viewId = item.getAttribute('data-view');
            switchView(viewId);
            
            navItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
        });
    });

    // Default view
    switchView('dashboard');
}

/**
 * View Switcher
 */
function switchView(viewId) {
    const startTime = performance.now();
    const container = document.getElementById('view-content');
    const title = document.getElementById('current-view-title');
    
    // Cleanup
    activeCharts.forEach(chart => chart.destroy());
    activeCharts = [];
    clearInterval(telemetryInterval);
    clearInterval(heatmapInterval);
    
    // Transition effect
    container.style.opacity = '0';
    setTimeout(() => {
        const titleMap = {
            'dashboard': 'Dashboard Overview',
            'realtime': 'Real-time Telemetry Stream',
            'audience': 'Audience Insights',
            'acquisition': 'Traffic Acquisition',
            'behavior': 'User Behavior',
            'funnels': 'Funnels & Conversions',
            'campaigns': 'Campaign Performance',
            'deliverability': 'Email Deliverability',
            'contacts': 'Contacts & Lead Scoring',
            'tracking': 'Web Tracking Setup',
            'reports': 'System Reports'
        };
        
        title.innerText = titleMap[viewId] || 'Analytics';
        renderViewContent(viewId, container);
        container.style.opacity = '1';
        
        // Increment view count for the session
        sessionViewCount++;
        updateSessionHUD();
        
        // Track the render completion
        trackRender(viewId, startTime);
    }, 200);
}

/**
 * View Renderers
 */
function renderViewContent(viewId, container) {
    switch (viewId) {
        case 'dashboard': renderDashboard(container); break;
        case 'realtime': renderRealTime(container); break;
        case 'audience': renderAudience(container); break;
        case 'acquisition': renderAcquisition(container); break;
        case 'behavior': renderBehavior(container); break;
        case 'funnels': renderFunnels(container); break;
        case 'campaigns': renderCampaigns(container); break;
        case 'deliverability': renderDeliverability(container); break;
        case 'contacts': renderContacts(container); break;
        case 'tracking': renderTracking(container); break;
        case 'reports': renderReports(container); break;
    }
}

/* 1. Dashboard Renderer */
function renderDashboard(container) {
    container.innerHTML = `
        <div class="span-3 stat-card">
            <div class="stat-header"><span class="stat-label">Sessions</span><span class="stat-trend up">+15%</span></div>
            <div class="stat-value">28,401</div>
            <div class="stat-chart-mini"><canvas id="c-sessions"></canvas></div>
        </div>
        <div class="span-3 stat-card">
            <div class="stat-header"><span class="stat-label">Bounce Rate</span><span class="stat-trend down">-4.2%</span></div>
            <div class="stat-value">38.1%</div>
            <div class="stat-chart-mini"><canvas id="c-bounce"></canvas></div>
        </div>
        <div class="span-3 stat-card">
            <div class="stat-header"><span class="stat-label">Med. Session Dur.</span><span class="stat-trend up">+2%</span></div>
            <div class="stat-value">01:52</div>
            <div class="stat-chart-mini"><canvas id="c-median"></canvas></div>
        </div>
        <div class="span-3 stat-card">
            <div class="stat-header"><span class="stat-label">Avg. Time on Page</span><span class="stat-trend up">+12%</span></div>
            <div class="stat-value">03:15</div>
            <div class="stat-chart-mini"><canvas id="c-avg-time"></canvas></div>
        </div>

        <div class="span-8 grid-item chart-container-large">
            <div class="card-header"><h3 class="card-title">Weekly Performance</h3></div>
            <div class="chart-box"><canvas id="mainChart"></canvas></div>
        </div>
        <div class="span-4 grid-item telemetry-container">
            <div class="card-header"><h3 class="card-title">Live Activity Ticker</h3> <span class="live-blink">LIVE</span></div>
            <div class="telemetry-log" id="telemetryLog" style="height: 350px;"></div>
        </div>
    `;
    
    initMiniChart('c-sessions', [10, 15, 8, 12, 14, 20, 18], '#7B55E6');
    initMiniChart('c-bounce', [45, 42, 40, 38, 39, 37, 38], '#EF4444');
    initMiniChart('c-median', [80, 90, 85, 95, 100, 110, 112], '#10B981');
    initMiniChart('c-avg-time', [120, 150, 140, 160, 180, 190, 195], '#4B4FE4');
    
    initMainChart('mainChart');
    startTelemetry('telemetryLog');
}

/* 2. Real-time Renderer */
function renderRealTime(container) {
    container.innerHTML = `
        <div class="span-8 grid-item">
            <div class="card-header"><h3 class="card-title">Real-time Interaction Heatmap</h3></div>
            <div class="heatmap-container shadow-sm" id="heatmap">
                <!-- Heatmap points injected here -->
            </div>
            <div style="margin-top: 16px; font-size: 0.8rem; font-weight: 600;">
                <span class="dot purple"></span> Live Clicks & Scroll Clusters
            </div>
        </div>
        <div class="span-4 grid-item">
            <div class="card-header"><h3 class="card-title">Live Visitors Breakdown</h3></div>
            <div class="stat-value" style="font-size: 4rem;">142</div>
            <div class="stat-label">Active Users Right Now</div>
            <hr style="margin: 24px 0; border: 1px solid #000;">
            <div class="location-grid">
                <div class="loc-item"><span>Vietnam</span><strong>84</strong></div>
                <div class="loc-item"><span>Singapore</span><strong>22</strong></div>
                <div class="loc-item"><span>US / EU</span><strong>36</strong></div>
            </div>
        </div>
    `;
    startHeatmap('heatmap');
}

/* 3. Audience Renderer */
function renderAudience(container) {
    container.innerHTML = `
        <div class="span-6 grid-item">
            <div class="card-header"><h3 class="card-title">Device Types</h3></div>
            <div class="chart-box" style="height: 300px;"><canvas id="c-devices"></canvas></div>
        </div>
        <div class="span-6 grid-item">
            <div class="card-header"><h3 class="card-title">New vs Returning</h3></div>
            <div class="chart-box" style="height: 300px;"><canvas id="c-users"></canvas></div>
        </div>
        <div class="span-12 grid-item">
            <div class="card-header"><h3 class="card-title">Geographic Locations (Top Cities)</h3></div>
            <div id="geoMap" style="height: 400px; border-radius: 8px; overflow: hidden; background: #f5f5f5;"></div>
        </div>
    `;
    initDoughnut('c-devices', ['Mobile', 'Desktop', 'Tablet'], [65, 30, 5], ['#7B55E6', '#4B4FE4', '#10B981']);
    initDoughnut('c-users', ['New', 'Returning'], [12401, 8211], ['#7B55E6', '#E5E7EB']);
    
    // Initialize geographic map
    setTimeout(() => {
        initGeoMap();
    }, 100);
}

/* 4. Acquisition Renderer */
function renderAcquisition(container) {
    container.innerHTML = `
        <div class="span-12 grid-item">
            <div class="card-header"><h3 class="card-title">Traffic by Channel</h3></div>
            <div class="chart-box" style="height: 300px;"><canvas id="c-channels"></canvas></div>
        </div>
        <div class="span-12 grid-item">
            <div class="card-header"><h3 class="card-title">Top UTM Campaigns</h3></div>
            <table class="brutalist-table">
                <thead><tr><th>Campaign</th><th>Source / Medium</th><th>Clicks</th><th>Conv %</th></tr></thead>
                <tbody>
                    <tr><td>Spring_Promo_2026</td><td>Email / newsletter</td><td>8,401</td><td>4.2%</td></tr>
                    <tr><td>LinkedIn_Growth</td><td>LinkedIn / paid</td><td>4,211</td><td>2.1%</td></tr>
                    <tr><td>Google_Search_AI</td><td>Google / organic</td><td>12,900</td><td>8.4%</td></tr>
                </tbody>
            </table>
        </div>
    `;
    initBarChart('c-channels', ['Organic', 'Direct', 'Referral', 'Email', 'Paid Social'], [12000, 8000, 3000, 5000, 2000], '#7B55E6');
}

/* 5. Behavior Renderer */
function renderBehavior(container) {
    container.innerHTML = `
        <div class="span-8 grid-item">
            <div class="card-header"><h3 class="card-title">Time on Page Breakdown</h3></div>
            <table class="brutalist-table">
                <thead><tr><th>Page URL</th><th>Entrances</th><th>Avg. Time</th><th>Exit Rate</th></tr></thead>
                <tbody>
                    <tr><td>/solutions/ai-agent</td><td>14,500</td><td>04:22</td><td>12%</td></tr>
                    <tr><td>/pricing</td><td>8,200</td><td>01:15</td><td>54%</td></tr>
                    <tr><td>/blog/automation-trends</td><td>2,401</td><td>06:40</td><td>8%</td></tr>
                </tbody>
            </table>
        </div>
        <div class="span-4 grid-item">
            <div class="card-header"><h3 class="card-title">Scroll Depth Distribution</h3></div>
            <div class="chart-box" style="height: 300px;"><canvas id="c-scroll"></canvas></div>
        </div>
    `;
    initBarChart('c-scroll', ['25%', '50%', '75%', '100%'], [84, 62, 41, 12], '#4B4FE4');
}

/* 6. Funnels Renderer */
function renderFunnels(container) {
    container.innerHTML = `
        <div class="span-8 grid-item">
            <div class="card-header"><h3 class="card-title">Standard Checkout Funnel</h3></div>
            <div class="funnel-viz" style="padding: 24px;">
                <div class="funnel-stage">
                    <div style="width: 150px; font-weight: 700;">Landing Page</div>
                    <div class="funnel-bar-container"><div class="funnel-bar" style="width: 100%;">24,592 (100%)</div></div>
                    <div class="drop-off"></div>
                </div>
                <div class="funnel-stage">
                    <div style="width: 150px; font-weight: 700;">Pricing View</div>
                    <div class="funnel-bar-container"><div class="funnel-bar" style="width: 60%;">14,755 (60%)</div></div>
                    <div class="drop-off">↓ 40%</div>
                </div>
                <div class="funnel-stage">
                    <div style="width: 150px; font-weight: 700;">Signup Started</div>
                    <div class="funnel-bar-container"><div class="funnel-bar" style="width: 15%;">3,688 (15%)</div></div>
                    <div class="drop-off">↓ 75%</div>
                </div>
                <div class="funnel-stage">
                    <div style="width: 150px; font-weight: 700;">Paid Customer</div>
                    <div class="funnel-bar-container"><div class="funnel-bar" style="width: 4.2%;">1,032 (4.2%)</div></div>
                    <div class="drop-off">↓ 72%</div>
                </div>
            </div>
        </div>
        <div class="span-4 grid-item">
            <div class="card-header"><h3 class="card-title">Micro-Conversions</h3></div>
            <div class="loc-item"><span>Scroll 80%</span><strong>14.2%</strong></div>
            <div class="loc-item"><span>CTA Clicked</span><strong>8.1%</strong></div>
            <div class="loc-item"><span>Watch Video</span><strong>5.4%</strong></div>
            <br>
            <div class="stat-card" style="box-shadow: none; border-color: #E5E7EB; background: #F8FAFC;">
                <div class="stat-label">Overall Conversion Rate</div>
                <div class="stat-value">4.2%</div>
            </div>
        </div>
    `;
}

/* 7. Campaigns Renderer */
function renderCampaigns(container) {
    container.innerHTML = `
        <div class="span-12 grid-item">
            <div class="card-header"><h3 class="card-title">All Campaigns</h3></div>
            <table class="brutalist-table">
                <thead><tr><th>Name</th><th>Type</th><th>Sent/Imp</th><th>CTR</th><th>Conversion</th></tr></thead>
                <tbody>
                    <tr><td>March_Product_Update</td><td>Email</td><td>42,000</td><td>12.4%</td><td>3.1%</td></tr>
                    <tr><td>LinkedIn_Ads_Top_Funnel</td><td>LinkedIn</td><td>128,401</td><td>1.2%</td><td>0.5%</td></tr>
                    <tr><td>Search_Retargeting</td><td>Search</td><td>15,900</td><td>8.2%</td><td>5.4%</td></tr>
                </tbody>
            </table>
        </div>
    `;
}

/* 8. Deliverability Renderer */
function renderDeliverability(container) {
    container.innerHTML = `
        <div class="span-4 grid-item delivery-health">
            <div class="card-header"><h3 class="card-title">Sender Reputation</h3></div>
            <div class="health-circle"><span class="health-val">98</span></div>
            <div class="stat-label" style="margin-top: 16px;">Excellent</div>
        </div>
        <div class="span-8 grid-item">
            <div class="card-header"><h3 class="card-title">Email Pipeline Health</h3></div>
            <div class="stats-grid" style="box-shadow: none; padding: 0;">
                <div class="span-6 stat-card" style="grid-column: span 6;">
                    <div class="stat-label">Delivery Rate</div>
                    <div class="stat-value">99.8%</div>
                </div>
                <div class="span-6 stat-card" style="grid-column: span 6;">
                    <div class="stat-label">Hard Bounce Rate</div>
                    <div class="stat-value" style="color: var(--color-red)">0.2%</div>
                </div>
                <div class="span-6 stat-card" style="grid-column: span 6;">
                    <div class="stat-label">Spam Complaint Rate</div>
                    <div class="stat-value">0.01%</div>
                </div>
                <div class="span-6 stat-card" style="grid-column: span 6;">
                    <div class="stat-label">Domain Blacklist Status</div>
                    <div class="stat-value" style="color: var(--color-green)">CLEAR</div>
                </div>
            </div>
        </div>
    `;
}

/* 9. Contacts Renderer */
function renderContacts(container) {
    container.innerHTML = `
        <div class="span-12 grid-item">
            <div class="card-header"><h3 class="card-title">Recent Leads from Site</h3></div>
            <table class="brutalist-table">
                <thead><tr><th>Name</th><th>Email</th><th>Source</th><th>Lead Score</th><th>Last Seen</th></tr></thead>
                <tbody>
                    <tr>
                        <td>Hoàng Nam</td>
                        <td>nam.h@cloud.com</td>
                        <td>LinkedIn</td>
                        <td><span class="lead-score score-high">95</span></td>
                        <td>2 mins ago</td>
                    </tr>
                    <tr>
                        <td>Elena Smith</td>
                        <td>e.smith@enterprise.co</td>
                        <td>Google</td>
                        <td><span class="lead-score score-medium">78</span></td>
                        <td>14 mins ago</td>
                    </tr>
                    <tr>
                        <td>Nguyễn Thị Ánh</td>
                        <td>anh@startup.vn</td>
                        <td>Direct</td>
                        <td><span class="lead-score score-low">34</span></td>
                        <td>1 hour ago</td>
                    </tr>
                </tbody>
            </table>
        </div>
    `;
}

/* 10. Web Tracking Renderer */
function renderTracking(container) {
    container.innerHTML = `
        <div class="span-6 grid-item">
            <div class="card-header">
                <h3 class="card-title">Tracking API</h3>
                <span class="live-blink" style="color: var(--color-blue); border-color: var(--color-blue);">API</span>
            </div>
            <div class="tracking-kv"><span>Endpoint</span><strong id="tracking-api-endpoint"></strong></div>
            <div class="tracking-kv"><span>Method</span><strong id="tracking-api-method"></strong></div>
            <div class="tracking-kv"><span>Auth</span><strong id="tracking-api-auth"></strong></div>
            <div class="tracking-kv"><span>Status</span><strong><span class="dot" id="tracking-api-dot"></span><span id="tracking-api-state"></span></strong></div>
            <div class="tracking-kv"><span>Last Event</span><strong id="tracking-last-event"></strong></div>
            <div class="tracking-kv"><span>Last Sync</span><strong id="tracking-last-sync"></strong></div>
            <div class="tracking-kv"><span>Response</span><strong id="tracking-response-code"></strong></div>
            <div class="tracking-kv"><span>Error</span><strong id="tracking-error-message"></strong></div>
            <button class="btn btn-dark" id="send-test-track" style="margin-top: 16px;">Send Test Event</button>
        </div>
        <div class="span-6 grid-item">
            <div class="card-header"><h3 class="card-title">Website Scroll Activity</h3></div>
            <div class="tracking-kv"><span>Active Sessions</span><strong id="site-active-sessions"></strong></div>
            <div class="tracking-kv"><span>Unique Sessions</span><strong id="site-unique-sessions"></strong></div>
            <div class="tracking-kv"><span>Unique Users</span><strong id="site-unique-users"></strong></div>
            <div class="tracking-kv"><span>Current Section</span><strong id="site-current-section"></strong></div>
            <div class="tracking-kv"><span>Section Title</span><strong id="site-current-title"></strong></div>
            <div class="tracking-kv"><span>Sections Viewed</span><strong id="site-sections-viewed"></strong></div>
            <div class="tracking-kv"><span>Last Depth</span><strong id="site-last-depth"></strong></div>
            <div class="tracking-kv"><span>Max Depth</span><strong id="site-max-depth"></strong></div>
            <div class="tracking-kv"><span>Last Event</span><strong id="site-last-event"></strong></div>
            <div class="tracking-kv"><span>Total Events</span><strong id="site-total-events"></strong></div>
            <div class="tracking-kv"><span>Last Updated</span><strong id="site-last-updated"></strong></div>
            <div class="tracking-kv"><span>Transport</span><strong id="site-api-status"></strong></div>
            <div class="tracking-kv"><span>Page Path</span><strong id="site-page-path"></strong></div>
        </div>
        <div class="span-6 grid-item">
            <div class="card-header"><h3 class="card-title">Recent Scroll Events</h3></div>
            <div class="tracking-event-list" id="site-tracking-events"></div>
        </div>
        <div class="span-6 grid-item">
            <div class="card-header"><h3 class="card-title">Top Sections</h3></div>
            <p class="tracking-meta">Moi dong cho biet section nao duoc luot toi nhieu nhat, tong views va so session da cham vao section do.</p>
            <div class="tracking-section-list" id="site-section-breakdown"></div>
        </div>
        <div class="span-6 grid-item">
            <div class="card-header"><h3 class="card-title">Payload Preview</h3></div>
            <p class="tracking-meta">This is the payload the dashboard sends for each view render and when you trigger a manual test event.</p>
            <pre class="tracking-code" id="tracking-payload-preview"></pre>
        </div>
        <div class="span-12 grid-item">
            <div class="card-header"><h3 class="card-title">dashboard.html Config</h3></div>
            <p class="tracking-meta">Update the inline <code>window.JOLY_TRACKING_CONFIG</code> block in <code>dashboard.html</code> with your real <code>apiBaseUrl</code> and auth token.</p>
            <pre class="tracking-code" id="tracking-snippet"></pre>
        </div>
    `;
    bindTrackingControls();
    refreshTrackingUI();
    refreshSiteTrackingUI();
}

function bindTrackingControls() {
    const sendTestButton = document.getElementById('send-test-track');
    if (!sendTestButton) return;

    sendTestButton.addEventListener('click', async () => {
        sendTestButton.disabled = true;
        sendTestButton.innerText = 'Sending...';

        await sendTrackingEvent('manual_test', {
            user_id: USER_ID,
            view_current: 'tracking',
            view_count: sessionViewCount,
            session_start: SESSION_START,
            source: 'dashboard_tracking_panel'
        });

        sendTestButton.disabled = false;
        sendTestButton.innerText = 'Send Test Event';
    });
}

/* 11. Reports Renderer */
function renderReports(container) {
    container.innerHTML = `
        <div class="span-12 grid-item shadow-sm">
            <div class="card-header"><h3 class="card-title">System & Custom Reports</h3></div>
            <div style="display: flex; gap: 24px; flex-wrap: wrap;">
                <div class="stat-card" style="min-width: 280px; box-shadow: none; border-color: #000;">
                    <h5 style="margin-bottom: 12px;">Weekly Growth PDF</h5>
                    <p style="font-size: 0.8rem; color: #6B7280; margin-bottom: 16px;">Generated automatically every Monday at 8 AM.</p>
                    <button class="btn btn-outline" style="width: 100%;">Download Latest</button>
                </div>
                <div class="stat-card" style="min-width: 280px; box-shadow: none; border-color: #000;">
                    <h5 style="margin-bottom: 12px;">Full Conversion CSV</h5>
                    <p style="font-size: 0.8rem; color: #6B7280; margin-bottom: 16px;">Raw data of every goal completion from 2026-03-01.</p>
                    <button class="btn btn-outline" style="width: 100%;">Export CSV</button>
                </div>
                <div class="stat-card" style="min-width: 280px; box-shadow: none; border-color: #000;">
                    <h5 style="margin-bottom: 12px;">Create New Report</h5>
                    <p style="font-size: 0.8rem; color: #6B7280; margin-bottom: 16px;">Schedule a custom report with filtered parameters.</p>
                    <button class="btn btn-dark" style="width: 100%;">Open Builder</button>
                </div>
            </div>
        </div>
    `;
}

async function sendTrackingEvent(eventName, payload) {
    const trackingPayload = {
        site_id: TRACKING_CONFIG.siteId,
        app_name: TRACKING_CONFIG.appName,
        event_name: eventName,
        ...payload,
        timestamp: payload.timestamp || new Date().toISOString()
    };

    trackingState.lastPayload = trackingPayload;
    trackingState.lastEventType = eventName;
    trackingState.lastError = '';
    trackingState.lastResponseCode = '';
    trackingState.lastResponseId = '';

    if (!TRACKING_CONFIG.enabled) {
        trackingState.lastStatus = 'idle';
        refreshTrackingUI();
        return { ok: false, skipped: true, reason: 'disabled' };
    }

    if (!isTrackingReady()) {
        trackingState.lastStatus = 'idle';
        refreshTrackingUI();
        return { ok: false, skipped: true, reason: 'missing-endpoint' };
    }

    trackingState.lastStatus = 'sending';
    refreshTrackingUI();

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), TRACKING_CONFIG.timeoutMs);

    console.group(`Tracker: [${eventName}]`);
    console.log('Endpoint:', getDashboardTrackingEndpoint());
    console.log('Payload:', trackingPayload);

    try {
        const response = await fetch(getDashboardTrackingEndpoint(), {
            method: TRACKING_CONFIG.method,
            body: JSON.stringify(trackingPayload),
            headers: buildTrackingHeaders(),
            signal: controller.signal
        });

        const rawBody = await response.text();
        let result = rawBody;

        try {
            result = rawBody ? JSON.parse(rawBody) : null;
        } catch (parseError) {
            // Keep the raw text response when the API does not return JSON.
        }

        if (!response.ok) {
            const apiMessage = typeof result === 'object' && result && result.message
                ? result.message
                : `HTTP ${response.status}`;
            throw new Error(apiMessage);
        }

        trackingState.lastStatus = 'success';
        trackingState.lastResponseCode = String(response.status);
        trackingState.lastResponseId = typeof result === 'object' && result && result.id ? String(result.id) : '';
        trackingState.lastSentAt = new Date().toISOString();
        refreshTrackingUI();

        if (TRACKING_CONFIG.mirrorEndpoint) {
            fetch(TRACKING_CONFIG.mirrorEndpoint, {
                method: TRACKING_CONFIG.method,
                body: JSON.stringify(trackingPayload),
                headers: buildTrackingHeaders()
            }).catch((mirrorError) => {
                console.error('Mirror API Error:', mirrorError);
            });
        }

        console.log('API Success:', result);
        pushToTelemetryLog(`<b>Tracking Sent</b>: ${eventName}`);
        return { ok: true, result };
    } catch (error) {
        const message = error.name === 'AbortError'
            ? `Request timed out after ${TRACKING_CONFIG.timeoutMs}ms`
            : error.message;

        trackingState.lastStatus = 'error';
        trackingState.lastError = message;
        refreshTrackingUI();

        console.error('API Error:', error);
        pushToTelemetryLog(`<b>Tracking Error</b>: ${message}`);
        return { ok: false, error };
    } finally {
        window.clearTimeout(timeoutId);
        console.groupEnd();
    }
}

/**
 * Tracking Service
 */
async function trackRender(viewId, startTime) {
    const renderTime = (performance.now() - startTime).toFixed(2);
    return sendTrackingEvent('view_render', {
        user_id: USER_ID,
        view_current: viewId,
        view_count: sessionViewCount,
        session_start: SESSION_START,
        performance_ms: renderTime
    });
}

function updateSessionHUD() {
    refreshTrackingUI();
}

function pushToTelemetryLog(msg) {
    const log = document.getElementById('telemetryLog');
    if (!log) return;
    
    const item = document.createElement('div');
    item.className = 'log-item';
    item.style.borderBottom = '1px solid #333';
    const time = new Date().toLocaleTimeString('en-GB', { hour12: false });
    item.innerHTML = `<span class="log-time" style="color: #F87171; margin-right: 8px;">[TRACK] ${time}</span> <span style="color: #F9FAFB;">${msg}</span>`;
    log.prepend(item);
    
    if (log.children.length > 50) log.removeChild(log.lastChild);
}

/**
 * Chart Helpers
 */
function initMiniChart(id, data, color) {
    const ctx = document.getElementById(id).getContext('2d');
    const chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [1,2,3,4,5,6,7],
            datasets: [{ data: data, borderColor: color, borderWidth: 2, fill: false, tension: 0.4, pointRadius: 0 }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { x: { display: false }, y: { display: false } }
        }
    });
    activeCharts.push(chart);
}

function initMainChart(id) {
    const ctx = document.getElementById(id).getContext('2d');
    const chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Sessions', data: [12000, 19000, 15000, 25000, 22000, 30000, 28401],
                borderColor: '#7B55E6', backgroundColor: 'rgba(123, 85, 230, 0.1)', fill: true, tension: 0.4
            }, {
                label: 'Conversion', data: [400, 600, 550, 900, 800, 1100, 1032],
                borderColor: '#4B4FE4', backgroundColor: 'rgba(75, 79, 228, 0.1)', fill: true, tension: 0.4
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true, grid: { borderDash: [5,5] } }, x: { grid: { display: false } } }
        }
    });
    activeCharts.push(chart);
}

function initDoughnut(id, labels, data, colors) {
    const ctx = document.getElementById(id).getContext('2d');
    const chart = new Chart(ctx, {
        type: 'doughnut',
        data: { labels: labels, datasets: [{ data: data, backgroundColor: colors, borderWidth: 2, borderColor: '#000' }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { font: { family: 'Space Mono' } } } } }
    });
    activeCharts.push(chart);
}

function initBarChart(id, labels, data, color) {
    const ctx = document.getElementById(id).getContext('2d');
    const chart = new Chart(ctx, {
        type: 'bar',
        data: { labels: labels, datasets: [{ data: data, backgroundColor: color, borderWidth: 2, borderColor: '#000' }] },
        options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } }
    });
    activeCharts.push(chart);
}

function initGeoMap() {
    const mapContainer = document.getElementById('geoMap');
    if (!mapContainer) return;
    
    // Geographic data for cities
    const cities = [
        { name: 'Hanoi, VN', lat: 21.0285, lng: 105.8542, users: 12401, color: '#7B55E6' },
        { name: 'HCM City, VN', lat: 10.7769, lng: 106.7009, users: 8211, color: '#4B4FE4' },
        { name: 'Singapore', lat: 1.3521, lng: 103.8198, users: 4102, color: '#10B981' },
        { name: 'San Francisco, US', lat: 37.7749, lng: -122.4194, users: 2011, color: '#F59E0B' }
    ];
    
    // Initialize map centered on Southeast Asia
    const map = L.map('geoMap').setView([10, 105], 4);
    
    // Add tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
    }).addTo(map);
    
    // Add markers for each city
    cities.forEach(city => {
        const markerSize = Math.sqrt(city.users / 1000) * 25;
        
        const marker = L.circleMarker([city.lat, city.lng], {
            radius: markerSize,
            fillColor: city.color,
            color: '#000',
            weight: 2,
            opacity: 0.7,
            fillOpacity: 0.6
        }).addTo(map);
        
        // Popup with city info
        marker.bindPopup(`
            <div style="font-family: 'Space Mono'; text-align: center;">
                <strong>${city.name}</strong><br>
                Users: ${city.users.toLocaleString()}<br>
                <small style="color: #666;">Circle size = user count</small>
            </div>
        `);
    });
}

/**
 * Simulation Engines
 */
function startTelemetry(id) {
    const log = document.getElementById(id);
    const msgs = ["Click /signup", "Scroll depth 50%", "Pageview /pricing", "User from Singapore", "Conversion: New Lead", "Click Pricing Demo"];
    telemetryInterval = setInterval(() => {
        const item = document.createElement('div');
        item.className = 'log-item';
        item.style.borderBottom = '1px solid #333';
        const time = new Date().toLocaleTimeString('en-GB', { hour12: false });
        item.innerHTML = `<span class="log-time" style="color: #6B7280; margin-right: 8px;">${time}</span> <span style="color: #A78BFA;">${msgs[Math.floor(Math.random()*msgs.length)]}</span>`;
        log.prepend(item);
        if (log.children.length > 50) log.removeChild(log.lastChild);
    }, 2000);
}

function startHeatmap(id) {
    const container = document.getElementById(id);
    heatmapInterval = setInterval(() => {
        const dot = document.createElement('div');
        dot.className = 'heatmap-point';
        dot.style.top = `${Math.random() * 100}%`;
        dot.style.left = `${Math.random() * 100}%`;
        container.appendChild(dot);
        setTimeout(() => dot.remove(), 4000);
    }, 1000);
}

