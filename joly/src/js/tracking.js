const TRACKING_API_BASE = "http://localhost:8787/api/tracking"; // Cập nhật URL tuyệt đối để gọi Backend từ Live Server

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
    site_id: "joly-landing",
    app_name: "Joly Landing Views",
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

  try {
    await fetch(`${TRACKING_API_BASE}/events`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });
  } catch(e) {
    console.warn("Tracking event failed to send", e);
  }
}

sendTrackingEvent("page_view");

const sections = Array.from(document.querySelectorAll("section[id]"));

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;

    const section = entry.target;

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
