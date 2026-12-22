/*
 * Sorozat figyelő | https://sorfi.org
 *
 * Options page
 */

import {applyTheme, getSettings, loadEpisodes} from "./sf-ch-common.js";

const keyInput = document.getElementById("nptKp");
const subtitleInput = document.getElementById("nptSub");
const nightInput = document.getElementById("nptNight");
const message = document.getElementById("message");

const {apiKey, night, isSubtitleChecking} = await getSettings();
keyInput.value = apiKey;
nightInput.value = String(night ?? "");
subtitleInput.checked = isSubtitleChecking;
applyTheme(night);

document.getElementById("options").addEventListener("submit", event => event.preventDefault());

keyInput.addEventListener("change", async () => {
    const keypass = keyInput.value.trim();
    await chrome.storage.local.set({keypass, episodesLoadedAt: 0});

    message.textContent = "API kulcs mentve, ellenőrzés...";
    try {
        await loadEpisodes(keypass);
        message.textContent = "API kulcs mentve, a kapcsolat működik.";
    } catch (error) {
        message.textContent = `API kulcs mentve. ${error.message}`;
    }
});

nightInput.addEventListener("change", async () => {
    const night = nightInput.value === "" ? undefined : nightInput.value === "true";
    await (night === undefined ? chrome.storage.local.remove("night") : chrome.storage.local.set({night}));
    applyTheme(night);
    message.textContent = "Téma beállítás mentve.";
});

subtitleInput.addEventListener("change", async () => {
    // Notify only about the subtitles found from now on
    await chrome.storage.local.set({subtitleChecking: subtitleInput.checked, subtitlesCheckedAt: Math.round(Date.now() / 1000)});
    message.textContent = "Felirat értesítő beállítás mentve.";
});
