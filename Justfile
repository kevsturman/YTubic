# Local task runner. `just` on its own runs the full CI-parity check.

# Full CI-parity check (default)
default: check

# Install / refresh frontend dependencies
install:
    pnpm install

# Run the Tauri app in dev (uses the isolated dev identifier)
dev:
    pnpm tauri:dev

# Run the frontend alone in a browser
web:
    pnpm dev

# Generate the route tree, then typecheck, lint and test — same order as CI
check:
    pnpm exec vite build
    pnpm exec tsc --noEmit
    pnpm lint
    pnpm test

# Rust unit tests (same command as CI)
rust-check:
    cargo test --lib --manifest-path src-tauri/Cargo.toml

# Build the native bundle for this OS
build:
    pnpm tauri build

# Add both macOS Rust targets needed for a universal build
setup-universal:
    rustup target add aarch64-apple-darwin x86_64-apple-darwin

# Build the universal macOS .dmg (run `just setup-universal` once first)
build-universal:
    pnpm tauri build --target universal-apple-darwin

# Autofix lint and formatting
fix:
    pnpm exec eslint . --fix
    pnpm format

# Remove frontend and Rust build output
clean:
    rm -rf dist src-tauri/target
