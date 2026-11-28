#!/usr/bin/env sh
# One-time setup: point this clone's git hooks to .githooks/.
git config core.hooksPath .githooks
echo "Git hooks enabled from .githooks/ (pre-commit, pre-push)."
