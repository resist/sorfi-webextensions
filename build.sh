#!/bin/sh
# Builds the package of the stores (Chrome, Firefox, Opera): dist/sorfi-<version>.zip
set -e
cd "$(dirname "$0")/chrome"
version=$(sed -n 's/.*"version": "\(.*\)".*/\1/p' manifest.json)
rm -f "../dist/sorfi-$version.zip"
zip -qr "../dist/sorfi-$version.zip" . -x '*.md'
echo "dist/sorfi-$version.zip"
