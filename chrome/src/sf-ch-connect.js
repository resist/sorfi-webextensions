/*
 * Sorozat figyelő | https://sorfi.org
 *
 * Content script of the settings page of Sorfi: stores the API key shown there by one click
 */

(async () => {
    const apiKey = document.getElementById("apiKey")?.textContent.trim();
    if (!apiKey) {
        return;
    }

    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-primary";

    const showConnected = () => {
        button.disabled = true;
        button.textContent = "A böngésző kiterjesztés össze van kapcsolva";
    };

    const {keypass} = await chrome.storage.local.get("keypass");
    if (keypass === apiKey) {
        showConnected();
    } else {
        button.textContent = "Böngésző kiterjesztés összekapcsolása";
    }

    button.addEventListener("click", async event => {
        // Only the user can connect, not a script of the page
        if (event.isTrusted) {
            await chrome.storage.local.set({keypass: apiKey, episodesLoadedAt: 0});
            showConnected();
        }
    });

    const container = document.createElement("p");
    container.className = "text-center";
    container.append(button);
    document.getElementById("apiKey").parentElement.after(container);
})();
