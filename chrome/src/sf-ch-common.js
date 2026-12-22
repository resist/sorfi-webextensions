/*
 * Sorozat figyelő | https://sorfi.org
 *
 * Shared by the background script, the popup and the options page
 */

export const BASE_URL = "https://sorfi.org/";

export async function getSettings() {
    const settings = await chrome.storage.local.get(["keypass", "night", "subtitleChecking"]);

    // Versions before 5.0 used localStorage, which is not available in the service worker of Chrome
    if (settings.keypass === undefined && globalThis.localStorage?.getItem("keypass")) {
        for (const name of ["night", "subtitleChecking"]) {
            if (localStorage.getItem(name) !== null) {
                settings[name] = localStorage.getItem(name) === "true";
            }
        }
        settings.keypass = localStorage.getItem("keypass");
        await chrome.storage.local.set(settings);
    }

    return {
        apiKey: settings.keypass === "0" ? "" : (settings.keypass ?? ""), // "0" was the default value before 5.1
        night: settings.night, // Undefined to follow the theme of the browser
        isSubtitleChecking: settings.subtitleChecking === true,
    };
}

export async function request(path, method = "GET") {
    let response;
    try {
        response = await fetch(BASE_URL + path, {method, credentials: "omit"});
    } catch {
        throw new Error("A Sorfi nem érhető el, ellenőrizd az internetkapcsolatot!");
    }

    if (response.status === 401 || response.status === 403) {
        throw new Error("Hibás API kulcs, ellenőrizd a Beállításokban!");
    }
    if (!response.ok) {
        throw new Error(`A Sorfi most nem tud válaszolni, próbáld újra később! (${response.status})`);
    }

    return response;
}

/**
 * Loads the episodes and shows the number of the aired, but not watched ones on the icon
 */
export async function loadEpisodes(apiKey) {
    const episodes = await (await request(`api/overview/${encodeURIComponent(apiKey)}`)).json();
    await storeEpisodes(episodes);

    return episodes;
}

export async function storeEpisodes(episodes) {
    await chrome.storage.local.set({episodes, episodesLoadedAt: Date.now()});

    const count = episodes.filter(episode => episode.isAired && !episode.markedAsWatched).length;
    await chrome.action.setBadgeBackgroundColor({color: "#e3423e"});
    await chrome.action.setBadgeText({text: count > 0 ? String(count) : ""});
}

export function getEpisodeUrl(programmeName, episodeId) {
    return `${BASE_URL}sorozat/${encodeURIComponent(programmeName)}/e/${episodeId}`;
}

export function applyTheme(night) {
    const isNight = night ?? matchMedia("(prefers-color-scheme: dark)").matches;
    document.getElementById("theme").href = `../css/sorfi-bootstrap-chrome${isNight ? "-dark" : ""}.css`;

    return isNight;
}
