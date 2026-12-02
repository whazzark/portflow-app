#!/bin/sh
# Runs one cargo task on the workspace of the API; called by the scripts of package.json.
set -eu
cd "$(dirname "$0")/.."

case "$1" in
  build) cargo build --all-targets ;;
  lint) cargo clippy --all-targets -- -D warnings ;;
  format:check) cargo fmt --all --check ;;
  test) cargo test ;;
  migrate) cargo run --quiet --package api -- migrate ;;
  seed) cargo run --quiet --package api --bin seed ;;
  # Describes each `sqlx::query!` in .sqlx/, from the database of DATABASE_URL. It has its
  # own target folder, cleaned first: cargo does not expand again what it has compiled.
  sql)
    cargo clean --quiet --target-dir target/sql --package infrastructure
    rm -rf .sqlx && mkdir .sqlx
    SQLX_OFFLINE=false SQLX_OFFLINE_DIR="$PWD/.sqlx" \
      cargo check --target-dir target/sql --package infrastructure
    ;;
  openapi) cargo run --quiet --package api -- openapi ../../packages/contracts/openapi.json ;;
  start) cargo run --quiet --package api -- serve ;;
  *) echo "apps/api: unknown task $1" >&2; exit 2 ;;
esac
