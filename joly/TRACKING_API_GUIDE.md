# Tracking API Guide

Tai lieu nay tong hop cac API tracking can goi de gan vao website khac.

## Base URL

Local:

```txt
http://localhost:8787/api/tracking
```

Neu deploy production, doi `http://localhost:8787` thanh domain API cua ban.

## API Can Goi

### 1. Health Check

```http
GET /api/tracking/health
```

Muc dich:
- Kiem tra API con song khong

Response:

```json
{
  "ok": true,
  "status": "healthy"
}
```

### 2. Ghi Event Tracking

```http
POST /api/tracking/events
Content-Type: application/json
```

Muc dich:
- Ghi `page_view`
- Ghi `section_view`
- Ghi `scroll_depth`

Response:

```json
{
  "ok": true,
  "id": "evt_1719999999999_ab12cd",
  "received_at": "2026-04-03T10:15:00.000Z"
}
```

### 3. Lay So Lieu Tong Hop Cho Dashboard

```http
GET /api/tracking/summary
```

Muc dich:
- Lay tong so event
- Lay current section
- Lay max depth
- Lay danh sach section duoc xem nhieu nhat

Response mau:

```json
{
  "ok": true,
  "summary": {
    "total_events": 42,
    "total_page_views": 8,
    "total_section_views": 20,
    "total_scroll_depth_events": 14,
    "unique_users": 5,
    "unique_sessions": 7,
    "active_sessions_5m": 3,
    "current_section": "pricing",
    "current_section_title": "Pricing",
    "sections_viewed": ["hero", "features", "pricing"],
    "last_depth": 75,
    "max_depth": 100,
    "last_event_name": "section_view",
    "last_event_at": "2026-04-03T10:15:00.000Z",
    "last_event_id": "evt_xxx",
    "last_scroll_y": 1480,
    "api_status": "live",
    "page_path": "/index.html",
    "section_breakdown": [
      {
        "section_id": "hero",
        "section_title": "Hero",
        "views": 12,
        "unique_sessions": 7
      },
      {
        "section_id": "pricing",
        "section_title": "Pricing",
        "views": 9,
        "unique_sessions": 5
      }
    ],
    "depth_breakdown": [
      { "depth_percent": 25, "hits": 10 },
      { "depth_percent": 50, "hits": 7 },
      { "depth_percent": 75, "hits": 5 },
      { "depth_percent": 100, "hits": 2 }
    ],
    "updated_at": "2026-04-03T10:15:01.000Z"
  }
}
```

### 4. Lay Event Gan Day

```http
GET /api/tracking/events/recent?limit=20
```

Muc dich:
- Hien recent activity trong dashboard
- Debug event vua gui

Response mau:

```json
{
  "ok": true,
  "events": [
    {
      "id": "evt_xxx",
      "event_name": "section_view",
      "section_id": "pricing",
      "section_title": "Pricing",
      "depth_percent": null,
      "page_path": "/index.html",
      "created_at": "2026-04-03T10:15:00.000Z"
    }
  ]
}
```

## Payload Can Gui

### Payload Chung

Moi event nen co:

```json
{
  "site_id": "my-website",
  "app_name": "My Website",
  "event_name": "section_view",
  "user_id": "u_123456",
  "session_id": "sess_123456",
  "session_start": "2026-04-03T10:00:00.000Z",
  "page_title": "Landing Page",
  "page_path": "/index.html",
  "page_url": "https://example.com/index.html",
  "referrer": "https://google.com",
  "timestamp": "2026-04-03T10:15:00.000Z"
}
```

### 1. page_view

```json
{
  "site_id": "my-website",
  "app_name": "My Website",
  "event_name": "page_view",
  "user_id": "u_123456",
  "session_id": "sess_123456",
  "session_start": "2026-04-03T10:00:00.000Z",
  "page_title": "Landing Page",
  "page_path": "/index.html",
  "page_url": "https://example.com/index.html",
  "referrer": "",
  "timestamp": "2026-04-03T10:00:01.000Z"
}
```

### 2. section_view

Day la event quan trong nhat neu ban muon "luot toi section nao thi ghi section do".

```json
{
  "site_id": "my-website",
  "app_name": "My Website",
  "event_name": "section_view",
  "user_id": "u_123456",
  "session_id": "sess_123456",
  "session_start": "2026-04-03T10:00:00.000Z",
  "page_title": "Landing Page",
  "page_path": "/index.html",
  "page_url": "https://example.com/index.html",
  "referrer": "",
  "section_id": "pricing",
  "section_index": 3,
  "section_title": "Pricing",
  "scroll_y": 1480,
  "document_height": 4200,
  "viewport_height": 900,
  "timestamp": "2026-04-03T10:15:00.000Z"
}
```

### 3. scroll_depth

```json
{
  "site_id": "my-website",
  "app_name": "My Website",
  "event_name": "scroll_depth",
  "user_id": "u_123456",
  "session_id": "sess_123456",
  "session_start": "2026-04-03T10:00:00.000Z",
  "page_title": "Landing Page",
  "page_path": "/index.html",
  "page_url": "https://example.com/index.html",
  "depth_percent": 75,
  "scroll_y": 1480,
  "document_height": 4200,
  "viewport_height": 900,
  "timestamp": "2026-04-03T10:15:05.000Z"
}
```

## Header Ho Tro

Mac dinh:

```http
Content-Type: application/json
```

Neu can Bearer token:

```http
Authorization: Bearer YOUR_TOKEN
```

Neu can API key:

```http
X-API-Key: YOUR_API_KEY
```

## Doan JavaScript Mau De Gan Vao Website Khac

```html
<script>
const TRACKING_API_BASE = "http://localhost:8787/api/tracking";

function getOrCreateId(key, prefix, storage) {
  let value = storage.getItem(key);
  if (!value) {
    value = prefix + Math.random().toString(36).slice(2, 11);
    storage.setItem(key, value);
  }
  return value;
}

const userId = getOrCreateId("demo_user_id", "u_", localStorage);
const sessionId = getOrCreateId("demo_session_id", "sess_", sessionStorage);
const sessionStart = new Date().toISOString();

async function sendTrackingEvent(eventName, payload = {}) {
  const body = {
    site_id: "my-website",
    app_name: "My Website",
    event_name: eventName,
    user_id: userId,
    session_id: sessionId,
    session_start: sessionStart,
    page_title: document.title,
    page_path: location.pathname,
    page_url: location.href,
    referrer: document.referrer || "",
    timestamp: new Date().toISOString(),
    ...payload
  };

  await fetch(`${TRACKING_API_BASE}/events`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });
}

sendTrackingEvent("page_view");

const viewedSections = new Set();
const sections = Array.from(document.querySelectorAll("section[id]"));

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;

    const section = entry.target;
    if (viewedSections.has(section.id)) return;
    viewedSections.add(section.id);

    sendTrackingEvent("section_view", {
      section_id: section.id,
      section_index: sections.indexOf(section) + 1,
      section_title: section.dataset.sectionTitle || section.querySelector("h1, h2, h3")?.textContent?.trim() || section.id,
      scroll_y: Math.round(window.scrollY),
      document_height: document.documentElement.scrollHeight,
      viewport_height: window.innerHeight
    });
  });
}, {
  rootMargin: "-45% 0px -45% 0px",
  threshold: 0
});

sections.forEach((section) => observer.observe(section));

const milestones = [25, 50, 75, 100];
const hitMilestones = new Set();

window.addEventListener("scroll", () => {
  const maxScrollable = document.documentElement.scrollHeight - window.innerHeight;
  if (maxScrollable <= 0) return;

  const depth = Math.round((window.scrollY / maxScrollable) * 100);

  milestones.forEach((milestone) => {
    if (depth >= milestone && !hitMilestones.has(milestone)) {
      hitMilestones.add(milestone);
      sendTrackingEvent("scroll_depth", {
        depth_percent: milestone,
        scroll_y: Math.round(window.scrollY),
        document_height: document.documentElement.scrollHeight,
        viewport_height: window.innerHeight
      });
    }
  });
}, { passive: true });
</script>
```

## Mapping Cho Dashboard

Dashboard dang dung cac endpoint nay:

- `GET /api/tracking/health`
- `POST /api/tracking/events`
- `GET /api/tracking/summary`
- `GET /api/tracking/events/recent?limit=20`

Neu website khac gui dung payload nhu tren vao API nay, `dashboard.html` se doc duoc va hien:

- Active Sessions
- Unique Sessions
- Unique Users
- Current Section
- Sections Viewed
- Last Depth
- Max Depth
- Recent Scroll Events
- Top Sections

## Field Quan Trong Nhat Neu Ban Chi Muon Track Section

Toi thieu can gui:

```json
{
  "event_name": "section_view",
  "section_id": "pricing",
  "section_title": "Pricing",
  "section_index": 3,
  "user_id": "u_123",
  "session_id": "sess_123",
  "timestamp": "2026-04-03T10:15:00.000Z"
}
```

## File Lien Quan Trong Repo Nay

- Frontend tracking: [src/main.js](c:/Users/LENOVO/Downloads/joly/src/main.js)
- Dashboard reading API: [src/dashboard.js](c:/Users/LENOVO/Downloads/joly/src/dashboard.js)
- Tracking API server: [server/tracking-api.mjs](c:/Users/LENOVO/Downloads/joly/server/tracking-api.mjs)

