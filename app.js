function renderUI(currentSubs) {
    const percent = Math.round((currentSubs / CONFIG.SUB_GOAL) * 100);
    const safePercent = Math.min(percent, 100);

    const currentEl = document.getElementById('counter-current');
    const fillEl = document.getElementById('bar-fill');
    const progressEl = document.getElementById('counter-current-progress');
    const goalEl = document.getElementById('subs-goal');

    if (currentEl) currentEl.innerText = currentSubs;
    if (fillEl) fillEl.style.width = safePercent + "%";
    if (progressEl) progressEl.innerText = "(" + safePercent + " %)";
    if (goalEl?.innerText !== CONFIG.SUB_GOAL.toString()) {
        goalEl.innerText = CONFIG.SUB_GOAL;
    }
}

function loadFromCacheAndRender() {
    const cachedData = localStorage.getItem('mono_subs_cache');
    if (!cachedData) return;

    console.log("Data is loaded from cache:", cachedData);
    renderUI(parseInt(cachedData, 10));
}

async function updateSubscribersCount() {
    const now = Date.now();
    const lastUpdateTime = localStorage.getItem('mono_subs_cache_time');

    if (lastUpdateTime && (now - parseInt(lastUpdateTime, 10) < CONFIG.UPDATE_INTERVAL_MS)) {
        console.log("Cache is fresh, so load the data from it");
        loadFromCacheAndRender();
        return;
    }

    try {
        console.log("Calling the API.");

        const response = await fetch(CONFIG.API_URL, { method: 'GET' });

        if (!response.ok) {
            console.error("API error:", response.status);
            loadFromCacheAndRender();
            return;
        }

        const data = await response.json();
        const currentSubs = data.subscribersCount || 0;

        localStorage.setItem('mono_subs_cache', currentSubs);
        localStorage.setItem('mono_subs_cache_time', now);

        renderUI(currentSubs);

    } catch (e) {
        console.error("Widget Error:", e);
        loadFromCacheAndRender();
    }
}

function init() {
    updateSubscribersCount();
    setInterval(updateSubscribersCount, CONFIG.UPDATE_INTERVAL_MS);
}

if (window.obsStudio) {
    window.addEventListener('onWidgetLoad', init);
} else {
    window.addEventListener('DOMContentLoaded', init);
}
