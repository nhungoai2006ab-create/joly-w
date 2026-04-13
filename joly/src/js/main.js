// main.js - Logic cho Landing Page Joly (Editorial Style)

const LANDING_TRACKING_DEFAULTS = {
    enabled: true,
    apiBaseUrl: '/api',
    mirrorEndpoint: '',
    method: 'POST',
    timeoutMs: 8000,
    siteId: 'joly-landing',
    appName: 'Joly Landing Page',
    headers: {},
    auth: {
        type: 'none',
        header: 'Authorization',
        prefix: 'Bearer',
        token: ''
    },
    scroll: {
        rootMargin: '-45% 0px -45% 0px',
        depthMilestones: [25, 50, 75, 100]
    }
};

const LANDING_USER_ID = getOrCreateLandingUserID();
const LANDING_SESSION_ID = getOrCreateLandingSessionID();
const LANDING_SESSION_START = new Date().toISOString();
const landingTrackingConfig = getLandingTrackingConfig();
const LANDING_TRACKING_STORAGE_KEYS = {
    snapshot: 'joly_site_tracking_snapshot',
    events: 'joly_site_tracking_events'
};

function getOrCreateLandingUserID() {
    let id = localStorage.getItem('joly_site_user_id');
    if (!id) {
        id = `site_${Math.random().toString(36).slice(2, 11)}`;
        localStorage.setItem('joly_site_user_id', id);
    }
    return id;
}

function getOrCreateLandingSessionID() {
    let id = sessionStorage.getItem('joly_site_session_id');
    if (!id) {
        id = `sess_${Math.random().toString(36).slice(2, 11)}`;
        sessionStorage.setItem('joly_site_session_id', id);
    }
    return id;
}

function getLandingTrackingConfig() {
    const rawConfig = window.JOLY_TRACKING_CONFIG || {};
    const rawAuth = rawConfig.auth || {};
    const rawScroll = rawConfig.scroll || {};
    const timeoutMs = Number(rawConfig.timeoutMs);
    const authType = typeof rawAuth.type === 'string' ? rawAuth.type.toLowerCase() : LANDING_TRACKING_DEFAULTS.auth.type;
    const safeAuthType = ['none', 'bearer', 'api-key'].includes(authType) ? authType : 'none';

    return {
        enabled: rawConfig.enabled !== false,
        apiBaseUrl: typeof rawConfig.apiBaseUrl === 'string' && rawConfig.apiBaseUrl.trim()
            ? rawConfig.apiBaseUrl.trim().replace(/\/$/, '')
            : LANDING_TRACKING_DEFAULTS.apiBaseUrl,
        mirrorEndpoint: typeof rawConfig.mirrorEndpoint === 'string' ? rawConfig.mirrorEndpoint.trim() : LANDING_TRACKING_DEFAULTS.mirrorEndpoint,
        method: typeof rawConfig.method === 'string' ? rawConfig.method.toUpperCase() : LANDING_TRACKING_DEFAULTS.method,
        timeoutMs: Number.isFinite(timeoutMs) && timeoutMs > 0 ? timeoutMs : LANDING_TRACKING_DEFAULTS.timeoutMs,
        siteId: typeof rawConfig.siteId === 'string' && rawConfig.siteId.trim() ? rawConfig.siteId.trim() : LANDING_TRACKING_DEFAULTS.siteId,
        appName: typeof rawConfig.appName === 'string' && rawConfig.appName.trim() ? rawConfig.appName.trim() : LANDING_TRACKING_DEFAULTS.appName,
        headers: rawConfig.headers && typeof rawConfig.headers === 'object' ? rawConfig.headers : {},
        auth: {
            type: safeAuthType,
            header: typeof rawAuth.header === 'string' && rawAuth.header.trim()
                ? rawAuth.header.trim()
                : (safeAuthType === 'api-key' ? 'X-API-Key' : 'Authorization'),
            prefix: typeof rawAuth.prefix === 'string' && rawAuth.prefix.trim() ? rawAuth.prefix.trim() : LANDING_TRACKING_DEFAULTS.auth.prefix,
            token: typeof rawAuth.token === 'string' ? rawAuth.token.trim() : LANDING_TRACKING_DEFAULTS.auth.token
        },
        scroll: {
            rootMargin: typeof rawScroll.rootMargin === 'string' && rawScroll.rootMargin.trim()
                ? rawScroll.rootMargin.trim()
                : LANDING_TRACKING_DEFAULTS.scroll.rootMargin,
            depthMilestones: normalizeDepthMilestones(rawScroll.depthMilestones)
        }
    };
}

function getLandingTrackingEndpoint() {
    return `${landingTrackingConfig.apiBaseUrl}/tracking/events`;
}

function normalizeDepthMilestones(values) {
    const source = Array.isArray(values) ? values : LANDING_TRACKING_DEFAULTS.scroll.depthMilestones;
    return [...new Set(source
        .map(value => Number(value))
        .filter(value => Number.isFinite(value) && value > 0 && value <= 100))]
        .sort((left, right) => left - right);
}

function buildLandingTrackingHeaders() {
    const headers = {
        'Content-Type': 'application/json; charset=UTF-8',
        ...landingTrackingConfig.headers
    };

    if (landingTrackingConfig.auth.token) {
        if (landingTrackingConfig.auth.type === 'bearer') {
            headers[landingTrackingConfig.auth.header] = `${landingTrackingConfig.auth.prefix} ${landingTrackingConfig.auth.token}`;
        }

        if (landingTrackingConfig.auth.type === 'api-key') {
            headers[landingTrackingConfig.auth.header] = landingTrackingConfig.auth.token;
        }
    }

    return headers;
}

function readLandingTrackingStorage(key, fallbackValue) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallbackValue;
    } catch (error) {
        console.error('[Tracking] could not read local storage:', error);
        return fallbackValue;
    }
}

function writeLandingTrackingStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error('[Tracking] could not write local storage:', error);
    }
}

function resetLandingTrackingDebugState() {
    try {
        localStorage.removeItem(LANDING_TRACKING_STORAGE_KEYS.snapshot);
        localStorage.removeItem(LANDING_TRACKING_STORAGE_KEYS.events);
    } catch (error) {
        console.error('[Tracking] could not reset local storage:', error);
    }
}

function createLandingTrackingRecord(eventName, payload, transportStatus) {
    const capturedAt = new Date().toISOString();
    const record = {
        id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        event_name: eventName,
        section_id: payload.section_id || payload.current_section || '',
        section_index: payload.section_index || null,
        section_title: payload.section_title || '',
        depth_percent: typeof payload.depth_percent === 'number' ? payload.depth_percent : null,
        scroll_y: typeof payload.scroll_y === 'number' ? payload.scroll_y : Math.round(window.scrollY),
        page_path: window.location.pathname,
        page_url: window.location.href,
        captured_at: capturedAt,
        transport_status: transportStatus
    };

    const events = readLandingTrackingStorage(LANDING_TRACKING_STORAGE_KEYS.events, []);
    events.unshift(record);
    writeLandingTrackingStorage(LANDING_TRACKING_STORAGE_KEYS.events, events.slice(0, 40));

    const previousSnapshot = readLandingTrackingStorage(LANDING_TRACKING_STORAGE_KEYS.snapshot, {
        current_section: '',
        current_section_title: '',
        sections_viewed: [],
        last_depth: 0,
        max_depth: 0,
        last_event_name: '',
        last_event_at: '',
        last_event_id: '',
        last_scroll_y: 0,
        total_events: 0,
        api_status: 'idle',
        page_path: window.location.pathname
    });

    const sectionsViewed = new Set(previousSnapshot.sections_viewed || []);
    if (record.section_id) sectionsViewed.add(record.section_id);

    const lastDepth = record.depth_percent ?? previousSnapshot.last_depth ?? 0;
    const snapshot = {
        ...previousSnapshot,
        current_section: record.section_id || previousSnapshot.current_section || '',
        current_section_title: record.section_title || previousSnapshot.current_section_title || '',
        sections_viewed: Array.from(sectionsViewed),
        last_depth: lastDepth,
        max_depth: Math.max(previousSnapshot.max_depth || 0, lastDepth),
        last_event_name: eventName,
        last_event_at: capturedAt,
        last_event_id: record.id,
        last_scroll_y: record.scroll_y,
        total_events: (previousSnapshot.total_events || 0) + 1,
        api_status: transportStatus,
        page_path: window.location.pathname
    };

    writeLandingTrackingStorage(LANDING_TRACKING_STORAGE_KEYS.snapshot, snapshot);
    return record;
}

function updateLandingTrackingRecordStatus(recordId, transportStatus) {
    const events = readLandingTrackingStorage(LANDING_TRACKING_STORAGE_KEYS.events, []);
    const updatedEvents = events.map((event) => {
        if (event.id !== recordId) return event;
        return {
            ...event,
            transport_status: transportStatus
        };
    });
    writeLandingTrackingStorage(LANDING_TRACKING_STORAGE_KEYS.events, updatedEvents);

    const previousSnapshot = readLandingTrackingStorage(LANDING_TRACKING_STORAGE_KEYS.snapshot, null);
    if (!previousSnapshot) return;

    if (previousSnapshot.last_event_id === recordId) {
        writeLandingTrackingStorage(LANDING_TRACKING_STORAGE_KEYS.snapshot, {
            ...previousSnapshot,
            api_status: transportStatus
        });
    }
}

async function sendLandingTrackingEvent(eventName, payload = {}) {
    const trackingPayload = {
        site_id: landingTrackingConfig.siteId,
        app_name: landingTrackingConfig.appName,
        event_name: eventName,
        user_id: LANDING_USER_ID,
        session_id: LANDING_SESSION_ID,
        session_start: LANDING_SESSION_START,
        page_title: document.title,
        page_path: window.location.pathname,
        page_url: window.location.href,
        referrer: document.referrer || '',
        timestamp: new Date().toISOString(),
        ...payload
    };
    const localRecord = createLandingTrackingRecord(
        eventName,
        trackingPayload,
        landingTrackingConfig.enabled ? 'queued' : 'disabled'
    );

    if (!landingTrackingConfig.enabled) {
        return { ok: false, skipped: true };
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), landingTrackingConfig.timeoutMs);

    try {
        const response = await fetch(getLandingTrackingEndpoint(), {
            method: landingTrackingConfig.method,
            body: JSON.stringify(trackingPayload),
            headers: buildLandingTrackingHeaders(),
            signal: controller.signal
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        updateLandingTrackingRecordStatus(localRecord.id, 'sent');
        if (landingTrackingConfig.mirrorEndpoint) {
            fetch(landingTrackingConfig.mirrorEndpoint, {
                method: landingTrackingConfig.method,
                body: JSON.stringify(trackingPayload),
                headers: buildLandingTrackingHeaders()
            }).catch((error) => {
                console.error('[Tracking] mirror request failed:', error);
            });
        }
        return { ok: true };
    } catch (error) {
        updateLandingTrackingRecordStatus(localRecord.id, 'error');
        console.error('[Tracking] request failed:', error);
        return { ok: false, error };
    } finally {
        window.clearTimeout(timeoutId);
    }
}

function getSectionName(section, index) {
    if (section.dataset.trackSection) return section.dataset.trackSection;
    if (section.id) return section.id;

    const firstClass = Array.from(section.classList)[0];
    return firstClass || `section-${index + 1}`;
}

function getSectionTitle(section) {
    const heading = section.querySelector('h1, h2, h3, h4, h5, h6');
    return heading ? heading.textContent.trim().replace(/\s+/g, ' ') : '';
}

function getScrollDepthPercent() {
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollableHeight <= 0) return 100;

    const depth = (window.scrollY / scrollableHeight) * 100;
    return Math.max(0, Math.min(100, depth));
}

function throttle(callback, waitMs) {
    let lastRun = 0;
    let timeoutId = null;
    let pendingArgs = [];

    return (...args) => {
        const now = Date.now();
        const remaining = waitMs - (now - lastRun);
        pendingArgs = args;

        if (remaining <= 0) {
            if (timeoutId) {
                window.clearTimeout(timeoutId);
                timeoutId = null;
            }

            lastRun = now;
            callback(...pendingArgs);
            return;
        }

        if (!timeoutId) {
            timeoutId = window.setTimeout(() => {
                lastRun = Date.now();
                timeoutId = null;
                callback(...pendingArgs);
            }, remaining);
        }
    };
}

function initSectionTracking() {
    const sections = Array.from(document.querySelectorAll('section'));
    const viewedSections = new Set();
    let currentSection = '';

    sections.forEach((section, index) => {
        section.dataset.sectionIndex = String(index + 1);
        if (!section.dataset.trackSection && !section.id) {
            section.dataset.trackSection = `section-${index + 1}`;
        }
    });

    const sectionObserver = new IntersectionObserver((entries) => {
        const visibleEntries = entries.filter(entry => entry.isIntersecting);
        visibleEntries.forEach(entry => {
            const section = entry.target;
            const sectionName = getSectionName(section, Number(section.dataset.sectionIndex) - 1);
            currentSection = sectionName;

            if (viewedSections.has(sectionName)) return;
            viewedSections.add(sectionName);

            sendLandingTrackingEvent('section_view', {
                section_id: sectionName,
                section_index: Number(section.dataset.sectionIndex),
                section_title: getSectionTitle(section),
                scroll_y: Math.round(window.scrollY),
                document_height: document.documentElement.scrollHeight,
                viewport_height: window.innerHeight
            });
        });
    }, {
        root: null,
        rootMargin: landingTrackingConfig.scroll.rootMargin,
        threshold: 0
    });

    sections.forEach(section => sectionObserver.observe(section));

    return {
        getCurrentSection: () => currentSection
    };
}

function initScrollDepthTracking(getCurrentSection) {
    const milestones = landingTrackingConfig.scroll.depthMilestones;
    const sentMilestones = new Set();

    const handleScroll = throttle(() => {
        const currentDepth = getScrollDepthPercent();

        milestones.forEach((milestone) => {
            if (currentDepth < milestone || sentMilestones.has(milestone)) return;

            sentMilestones.add(milestone);
            sendLandingTrackingEvent('scroll_depth', {
                depth_percent: milestone,
                current_section: getCurrentSection() || '',
                scroll_y: Math.round(window.scrollY),
                document_height: document.documentElement.scrollHeight,
                viewport_height: window.innerHeight
            });
        });
    }, 250);

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
}

document.addEventListener('DOMContentLoaded', () => {
    resetLandingTrackingDebugState();
    sendLandingTrackingEvent('page_view');

    const sectionTracking = initSectionTracking();
    initScrollDepthTracking(() => sectionTracking.getCurrentSection());

    // 1. Smooth Scrolling cho Navigation links
    const navLinks = document.querySelectorAll('a[href^="#"]');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // 2. Xử lý Form Đăng ký (Lead Gen)
    const leadForm = document.getElementById('lead-gen-form');
    if (leadForm) {
        leadForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const submitBtn = leadForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerText;
            submitBtn.innerText = 'Đang kết nối...';
            submitBtn.style.opacity = '0.7';
            
            setTimeout(() => {
                submitBtn.innerText = 'Đã nhận thông tin!';
                submitBtn.style.backgroundColor = '#10B981'; // Xanh lá
                submitBtn.style.color = 'white';
                setTimeout(() => {
                    leadForm.reset();
                    submitBtn.innerText = originalText;
                    submitBtn.style.backgroundColor = '';
                    submitBtn.style.opacity = '1';
                }, 3000);
            }, 1000);
        });
    }

    // 3. Xử lý Prompt Form Hero (Trải nghiệm AI ảo)
    const promptForm = document.getElementById('hero-prompt-form');
    if (promptForm) {
        promptForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const submitBtn = promptForm.querySelector('button');
            const input = promptForm.querySelector('input');
            if(input.value.trim() === '') return;
            
            const originalText = submitBtn.innerText;
            submitBtn.innerText = 'Đang khởi tạo AI...';
            
            setTimeout(() => {
                submitBtn.innerText = 'Luồng đã sẵn sàng!';
                submitBtn.style.backgroundColor = '#10B981'; // Green
                setTimeout(() => {
                    input.value = '';
                    submitBtn.innerText = originalText;
                    submitBtn.style.backgroundColor = '';
                }, 2000);
            }, 1500);
        });
        
        // Tags suggestion click
        const tags = document.querySelectorAll('.suggestion-tag');
        tags.forEach(tag => {
            tag.addEventListener('click', () => {
                const input = promptForm.querySelector('input');
                input.value = tag.innerText;
                input.focus();
            });
        });
    }

    // 4. Hiệu ứng Intersection Observer để lazy load/fade-in
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Apply fade-in animation for feature cards (Bento box & Business cards & Chat)
    const featureCards = document.querySelectorAll('.bento-card, .testi-card, .business-card, .lg-container, .chat-bubble, .p-feature-cell');
    featureCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = `all 0.5s cubic-bezier(0.16, 1, 0.3, 1) ${Math.min((index % 6) * 0.1, 0.5)}s`;
        observer.observe(card);
    });

    // 5. Accordion Logic cho khối "Launch and Grow"
    const accordionItems = document.querySelectorAll('.lg-accordion-item');
    accordionItems.forEach(item => {
        item.addEventListener('click', () => {
            // Close all other items
            accordionItems.forEach(otherItem => {
                if (otherItem !== item) {
                    otherItem.classList.remove('active');
                    const otherIcon = otherItem.querySelector('.acc-icon');
                    if(otherIcon) otherIcon.innerText = '+';
                }
            });
            // Toggle current item
            const isActive = item.classList.contains('active');
            if(!isActive) {
                item.classList.add('active');
                const icon = item.querySelector('.acc-icon');
                if(icon) icon.innerText = '✕';
            }
        });
    });
});
