// Emscripten in libSquoosh 0.5.3 uses filesystem WASM loading on Node.
// Newer Node versions expose fetch, which this older build mistakes for browser fetch.
globalThis.fetch = undefined;
delete globalThis.navigator;
