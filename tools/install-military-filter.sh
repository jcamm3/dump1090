#!/bin/bash
# Install (or remove) the SkyAware military aircraft filter on a PiAware.
#
# Copies the modified SkyAware web files from the military-filter branch of
# your dump1090 fork into /usr/share/skyaware/html, keeping a backup of the
# originals. Run it again after any dump1090-fa package update, because the
# update puts the stock files back.
#
#   sudo bash install-military-filter.sh            # install / reinstall
#   sudo bash install-military-filter.sh --restore  # put the stock files back

set -euo pipefail

REPO="${REPO:-jcamm3/dump1090}"
BRANCH="${BRANCH:-military-filter}"
HTML_DIR="/usr/share/skyaware/html"
BACKUP_DIR="/usr/share/skyaware/html.stock"
FILES="index.html script.js planeObject.js style.css military.js"
BUILT_FOR="11.1"

if [ "$(id -u)" -ne 0 ]; then
        echo "Run this with sudo." >&2
        exit 1
fi

if [ ! -d "$HTML_DIR" ]; then
        echo "$HTML_DIR not found - is dump1090-fa installed?" >&2
        exit 1
fi

if [ "${1:-}" = "--restore" ]; then
        if [ ! -d "$BACKUP_DIR" ]; then
                echo "No backup at $BACKUP_DIR - nothing to restore." >&2
                exit 1
        fi
        for f in $FILES; do
                if [ -f "$BACKUP_DIR/$f" ]; then
                        cp "$BACKUP_DIR/$f" "$HTML_DIR/$f"
                else
                        rm -f "$HTML_DIR/$f"    # military.js has no stock copy
                fi
        done
        echo "Stock SkyAware files restored."
        exit 0
fi

installed="$(dpkg-query -W -f='${Version}' dump1090-fa 2>/dev/null || echo unknown)"
case "$installed" in
        ${BUILT_FOR}*) ;;
        *)
                echo "WARNING: dump1090-fa $installed is installed; these files were built from v$BUILT_FOR."
                echo "         Rebase the military-filter branch onto the matching tag before installing."
                read -r -p "Install anyway? [y/N] " answer
                [ "$answer" = "y" ] || [ "$answer" = "Y" ] || exit 1
                ;;
esac

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

for f in $FILES; do
        url="https://raw.githubusercontent.com/$REPO/$BRANCH/public_html/$f"
        if ! wget -q -O "$tmp/$f" "$url"; then
                echo "Download failed: $url" >&2
                exit 1
        fi
done

# Back up the stock files once per package version, so a reinstall
# never overwrites the backup with already-modified files
stamp="$BACKUP_DIR/.version"
if [ ! -f "$stamp" ] || [ "$(cat "$stamp")" != "$installed" ]; then
        if ! grep -q "military.js" "$HTML_DIR/index.html"; then
                rm -rf "$BACKUP_DIR"
                mkdir -p "$BACKUP_DIR"
                for f in $FILES; do
                        [ -f "$HTML_DIR/$f" ] && cp "$HTML_DIR/$f" "$BACKUP_DIR/$f"
                done
                echo "$installed" > "$stamp"
                echo "Stock files backed up to $BACKUP_DIR"
        fi
fi

for f in $FILES; do
        install -m 644 "$tmp/$f" "$HTML_DIR/$f"
done

echo "Military filter installed. Reload SkyAware with Ctrl+F5."
