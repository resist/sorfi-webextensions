/*
 * Sorozat figyelő | https://sorfi.org
 *
 * Search of programmes in the address bar: "sf", space, title
 */

import {BASE_URL, request} from "./sf-ch-common.js";

const MIN_LENGTH = 2;
const MAX_SUGGESTIONS = 8;

let programmes; // Promise, the browser also caches the response for an hour

function loadProgrammes() {
    programmes ??= request("api/typeahead")
        .then(response => response.json())
        .then(items => items.map(item => ({...item, searchable: normalize(item.title)})))
        .catch(error => {
            programmes = undefined;
            throw error;
        });

    return programmes;
}

/**
 * Lower case without accents
 */
function normalize(text) {
    return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

/**
 * Descriptions are XML in Chrome, but plain text in Firefox
 */
function escapeDescription(text) {
    return chrome.runtime.getURL("").startsWith("moz-extension:")
        ? text
        : text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

function find(items, text) {
    const term = normalize(text);
    const matches = items.filter(item => item.searchable.includes(term));
    // Titles beginning with the term are the first ones, the shortest is the closest
    matches.sort((a, b) => b.searchable.startsWith(term) - a.searchable.startsWith(term) || a.title.length - b.title.length);

    // A programme is listed by each of its titles
    const ids = new Set();

    return matches.filter(({id}) => !ids.has(id) && ids.add(id)).slice(0, MAX_SUGGESTIONS);
}

chrome.omnibox.setDefaultSuggestion({description: "Sorozat keresése a Sorozat figyelőn"});

chrome.omnibox.onInputChanged.addListener(async (text, suggest) => {
    if (text.trim().length < MIN_LENGTH) {
        return;
    }

    suggest(find(await loadProgrammes(), text).map(({name, title, alt}) => ({
        content: `${BASE_URL}sorozat/${encodeURIComponent(name)}`,
        description: escapeDescription(alt ? `${title} (${alt})` : title),
    })));
});

chrome.omnibox.onInputEntered.addListener((text, disposition) => {
    const term = text.replaceAll("/", " ").trim();
    const url = text.startsWith(BASE_URL) ? text : `${BASE_URL}sorozatok${term === "" ? "" : `/keres/${encodeURIComponent(term)}`}`;

    if (disposition === "currentTab") {
        chrome.tabs.update({url});
    } else {
        chrome.tabs.create({url, active: disposition === "newForegroundTab"});
    }
});
