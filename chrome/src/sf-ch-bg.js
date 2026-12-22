/*
 * Sorozat figyelő | https://sorfi.org
 *
 * Runs only for the time of an event, then the browser stops it: state must be kept in the storage
 */

import {getEpisodeUrl, getSettings, loadEpisodes, request} from "./sf-ch-common.js";
import "./sf-ch-omnibox.js";

const ALARM_NAME = "refresh";
const ALARM_PERIOD_MINUTES = 10;
const MAX_SUBTITLE_AGE = 24 * 3600; // Do not flood after a long break

async function refresh() {
    const {apiKey, isSubtitleChecking} = await getSettings();
    if (apiKey === "") {
        return;
    }

    const results = await Promise.allSettled([
        loadEpisodes(apiKey),
        isSubtitleChecking ? checkSubtitles(apiKey) : null,
    ]);
    results.filter(result => result.status === "rejected").forEach(result => console.error(result.reason));
}

async function checkSubtitles(apiKey) {
    const now = Math.round(Date.now() / 1000);
    const {subtitlesCheckedAt = now} = await chrome.storage.local.get("subtitlesCheckedAt");
    const since = Math.max(subtitlesCheckedAt, now - MAX_SUBTITLE_AGE);

    const subtitles = await (await request(`api/subtitle/alert/${since}/${encodeURIComponent(apiKey)}`, "POST")).json();
    await chrome.storage.local.set({subtitlesCheckedAt: now});

    for (const subtitle of subtitles) {
        const languages = [subtitle.isNewHungarian ? "magyar" : "", subtitle.isNewEnglish ? "angol" : ""].filter(Boolean);

        // The id is the URL to open. Firefox rejects the "buttons" and "requireInteraction" options.
        await chrome.notifications.create(getEpisodeUrl(subtitle.programmeName, subtitle.episodeId), {
            type: "basic",
            title: `Új ${languages.join(" és ")} felirat`,
            message: `${subtitle.programmePrimaryTitle} ${subtitle.episodeSeason}×${subtitle.episodeNumber}`,
            iconUrl: chrome.runtime.getURL("assets/sorfi_icon128.png"),
        });
    }
}

chrome.alarms.onAlarm.addListener(refresh);
chrome.runtime.onInstalled.addListener(refresh);
chrome.runtime.onStartup.addListener(refresh);
chrome.notifications.onClicked.addListener(url => {
    chrome.tabs.create({url});
    chrome.notifications.clear(url);
});
chrome.storage.local.onChanged.addListener(({keypass}) => {
    if (keypass) {
        refresh();
    }
});

// Firefox forgets the alarms when it is closed
chrome.alarms.get(ALARM_NAME).then(alarm => alarm ?? chrome.alarms.create(ALARM_NAME, {periodInMinutes: ALARM_PERIOD_MINUTES}));
