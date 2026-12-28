#!/bin/sh
# Brings the lessons (web/ and lessons.json) into the project.
# usage: sh tools/content.sh          the lessons chosen for the next version of the app (the tag "app-content", set by the job "lessons" with "first")
#        sh tools/content.sh newest   the newest lessons that the installed apps load by themselves (the branch "content")
set -e
cd "$(dirname "$0")/.."
if [ "$1" = newest ]; then R=refs/heads/content; else R=refs/tags/app-content; fi
git fetch -q --depth 1 origin "$R"
rm -rf web lessons.json
git archive FETCH_HEAD web lessons.json | tar xf -
echo "lessons $(cat lessons.json) from $(git rev-parse --short FETCH_HEAD), $(find web -type f | wc -l) files"
