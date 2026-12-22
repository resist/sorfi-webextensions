/*
 * Sorozat figyelő | https://sorfi.org
 *
 * Popup: list of the overview
 */

import {applyTheme, BASE_URL, getEpisodeUrl, getSettings, loadEpisodes, request, storeEpisodes} from "./sf-ch-common.js";

const CACHE_LIFETIME = 3600 * 1000;
const PERMISSION = {origins: [`${BASE_URL}*`]};

const list = document.getElementById("sfdata");
const message = document.getElementById("message");
const permissionButton = document.getElementById("permission");

const {apiKey, night} = await getSettings();
const isNight = applyTheme(night);

permissionButton.addEventListener("click", async () => {
    if (await chrome.permissions.request(PERMISSION)) {
        await start();
    }
});
await start();

async function start() {
    message.textContent = "";
    permissionButton.hidden = true;

    if (apiKey === "") {
        document.getElementById("connect").hidden = false;
        return;
    }

    // Users can revoke it in Firefox
    if (!await chrome.permissions.contains(PERMISSION)) {
        permissionButton.hidden = false;
        return;
    }

    const {episodes, episodesLoadedAt} = await chrome.storage.local.get(["episodes", "episodesLoadedAt"]);
    if (episodes && Date.now() - episodesLoadedAt < CACHE_LIFETIME) {
        render(episodes);
    }

    try {
        render(await loadEpisodes(apiKey));
    } catch (error) {
        message.textContent = error.message;
    }
}

function render(episodes) {
    const {aired = [], upcoming = []} = Object.groupBy(
        episodes.filter(episode => !episode.markedAsWatched),
        episode => episode.isAired ? "aired" : "upcoming",
    );

    list.replaceChildren(...createGroup("Nézhető", aired, episodes), ...createGroup("Hamarosan", upcoming, episodes));
    message.textContent = aired.length === 0 ? "Kifogytál a néznivalókból :(" : "";
}

function createGroup(title, group, episodes) {
    if (group.length === 0) {
        return [];
    }

    const header = document.createElement("h2");
    header.className = "fs-6 text-muted mt-2 mb-1";
    header.textContent = `${title} (${group.length})`;

    return [header, ...group.map(episode => createRow(episode, episodes))];
}

function createRow(episode, episodes) {
    const row = document.getElementById("episode-row").content.firstElementChild.cloneNode(true);
    const find = name => row.querySelector(`.c-${name}`);

    row.classList.add(isNight ? "bg-dark" : "bg-light", ...(episode.isAired ? ["border", "border-success"] : ["text-muted"]));
    find("date").textContent = episode.airDateSimplified;
    find("day").textContent = episode.airDayName;
    find("episode-title").textContent = episode.title;
    find("episode-title").href = getEpisodeUrl(episode.programmeName, episode.id);
    find("programme").textContent = `${episode.programmePrimaryTitle} ${episode.seasonNumber}×${episode.episodeNumber}`;
    find("programme").href = `${BASE_URL}sorozat/${encodeURIComponent(episode.programmeName)}`;
    find("programme").classList.add(episode.isAired ? "text-success" : "text-muted");

    if (episode.isAired) {
        find("controls").append(...createSearchLinks(episode.customLinksHtml), createSubtitleIcon(episode));
        if (episode.markedAsDownloaded !== null) {
            find("controls").append(createMarkButton(episode, episodes, "markedAsDownloaded", "d", "Letöltve", "Nincs letöltve"));
        }
        find("controls").append(createMarkButton(episode, episodes, "markedAsWatched", "w", "Megnézve", "Nincs megnézve"));
    }

    return row;
}

/**
 * Rebuilds the links instead of inserting the HTML of the response
 */
function createSearchLinks(html) {
    const links = new DOMParser().parseFromString(html, "text/html").querySelectorAll("a[href^='https://'], a[href^='http://']");

    return Array.from(links, source => {
        const link = document.createElement("a");
        link.href = source.getAttribute("href");
        link.title = source.title;
        link.target = "_blank";
        link.rel = "noreferrer";
        link.className = "search-link ms-1";

        const icon = document.createElement("span");
        const sourceIcon = source.querySelector("span");
        icon.className = sourceIcon?.className || "ti-new-window";
        icon.style.color = sourceIcon?.style.color ?? "";
        link.append(icon);

        return link;
    });
}

function createSubtitleIcon(episode) {
    if (episode.hasHungarianSubtitle) {
        return createIcon("hunSub", "Van magyar felirat");
    }

    return episode.hasEnglishSubtitle ? createIcon("enSub", "Van angol felirat") : createIcon("noSub", "Nincs magyar vagy angol felirat");
}

function createIcon(name, title) {
    const icon = document.createElement("img");
    icon.className = "ms-1 btn-sfw";
    setIcon(icon, name, title);

    return icon;
}

function setIcon(icon, name, title) {
    icon.src = `../icons/${name}.svg`;
    icon.alt = icon.title = title;
}

/**
 * @param property Of the episode, it is toggled
 * @param action "d" or "w", with "x" prefix to remove the mark
 */
function createMarkButton(episode, episodes, property, action, onTitle, offTitle) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "mark-button";
    const icon = createIcon("", "");
    const update = () => setIcon(icon, (episode[property] ? "" : "x") + action, episode[property] ? onTitle : offTitle);
    update();
    button.append(icon);

    button.addEventListener("click", async () => {
        button.disabled = true;
        try {
            await request(`api/mark/${(episode[property] ? "x" : "") + action}/${episode.programmeId}/${episode.id}/${encodeURIComponent(apiKey)}`, "POST");
            episode[property] = episode[property] ? 0 : 1;
            update();
            message.textContent = "";
            await storeEpisodes(episodes);
        } catch (error) {
            message.textContent = error.message;
        }
        button.disabled = false;
    });

    return button;
}
