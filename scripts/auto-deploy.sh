#!/usr/bin/env sh
# Puts the newest commit of the production branch online. Run by the systemd
# timer from install-auto-deploy.sh. A commit is tried once: when its build
# fails, the running site stays up and the next commit is tried instead.
set -eu

# Everything is in a function, so an update of this file cannot change a run.
main() {
    cd "$(dirname "$0")/.."
    branch="${DEPLOY_BRANCH:-production}"
    state="$(git rev-parse --git-dir)/auto-deploy-commit"
    export GIT_TERMINAL_PROMPT=0

    git fetch --quiet origin "$branch"
    target="$(git rev-parse FETCH_HEAD)"
    [ "$target" != "$(cat "$state" 2>/dev/null || true)" ] || exit 0

    echo "Mise en ligne de $(git log -1 --format='%h %s' "$target")"
    git merge --quiet --ff-only "$target"
    printf '%s\n' "$target" > "$state"
    make up
    docker image prune --force >/dev/null
    echo "Mise en ligne terminée"
    exit 0
}

main
