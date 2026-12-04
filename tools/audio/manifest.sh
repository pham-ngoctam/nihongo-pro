cd "$(dirname "$0")/../../audio" && printf 'window.NP_AUDIO="%s";\n' "$(ls *.mp3 | sed 's/\.mp3$//' | sort | tr '\n' ' ' | sed 's/ $//')" > index.js && wc -c index.js
