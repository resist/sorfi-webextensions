# sorfi-webextensions

**Browser extension for [Sorozat figyelő](https://sorfi.org) , using webextension API of Chrome/Firefox/Opera**

https://github.com/resist/sorfi-webextensions/

(c) 2022 resist | https://resist.hu | https://sorfi.org

(c) 2018 Speeder

## Development

+ Sorfi apps documentation: https://sorfi.org/dokumentacio/app
+ Sorfi API: https://sorfi.org/dokumentacio/api
+ Sorfi contact: https://sorfi.org/dokumentacio/kapcsolat

## Usage

+ Connect the extension to the account by the button of the [Sorfi settings page](https://sorfi.org/beallitasok#account), or copy the API key from there to the options page of the extension.
+ Search programmes in the address bar: `sf`, space, title.

For more details visit wiki: https://sorfi.org/dokumentacio/app

## Build

+ The same package is used in every browser (Manifest V3, Chrome 121+, Firefox 140+): `./build.sh` creates `dist/sorfi-<version>.zip`. Increase `version` in `chrome/manifest.json` first.
+ Temporary installation in Firefox: `about:debugging#/runtime/this-firefox`, select `chrome/manifest.json`.
+ Temporary installation in Chrome: `chrome://extensions`, developer mode, load the unpacked `chrome` directory.
+ The gecko id of the manifest must be the same as the id in the Firefox store, do not change it.

## Releases and builds

+ https://github.com/resist/sorfi-webextensions/releases

## Distributions in web stores

+ [Chrome](https://chrome.google.com/webstore/detail/sorozat-figyel%C5%91-felirat-%C3%A9/lahojbgffaeejkoajepnbokllomnpbnk?hl=hu) ([dev](https://chrome.google.com/webstore/devconsole/))
+ [Firefox](https://addons.mozilla.org/hu/firefox/addon/sorozat-figyel%C5%91-felirat/) ([dev](https://addons.mozilla.org/hu/developers/addon/sorozat-figyel%C5%91-felirat/versions/submit/))
+ [Opera](https://addons.opera.com/hu/extensions/details/sorozat-figyelo/) ([dev](https://addons.opera.com/developer/package/124475/?tab=versions))

## License

GNU GENERAL PUBLIC LICENSE

See LICENSE file
