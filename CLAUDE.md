# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Overview

This repository contains an OpenHarmony-compatible version of the Axios HTTP client library. It's adapted from the original Axios library to work with OpenHarmony's network APIs while maintaining the same API and features.

## Codebase Structure

- `library/` - Contains the main Axios library code adapted for OpenHarmony
  - `src/main/ets/components/lib/` - Core Axios implementation
  - `src/main/ets/components/lib/adapters/ohos/` - OpenHarmony-specific network adapters
- `entry/` - Sample application demonstrating Axios usage
- `HttpServe/` - Local server for testing
- `screenshots/` - Demo screenshots

## Key Architecture

1. **Core Axios Implementation**: Standard Axios architecture with interceptors, config merging, and error handling
2. **OpenHarmony Adapters**: Platform-specific network implementations in `library/src/main/ets/components/lib/adapters/ohos/`
   - `http.js` - Standard HTTP requests
   - `upload.js` - File upload functionality
   - `download.js` - File download functionality
3. **Platform Integration**: Uses OpenHarmony's `@ohos.net.http` and `@ohos.file.fs` modules

## Development Commands

### Building the Project
```bash
# Build the entire project
hvigor build

# Build only the library module
hvigor build --mode module -p library

# Build the entry module (sample app)
hvigor build --mode module -p entry
```

### Running Tests
```bash
# Run tests (requires OpenHarmony DevEco Studio test environment)
hvigor test
```

### Installing Dependencies
```bash
# Install OpenHarmony package dependencies
ohpm install
```

## Common Development Tasks

1. **Library Development**: Work in `library/src/main/ets/components/lib/` for core functionality
2. **Platform Adapters**: Modify files in `library/src/main/ets/components/lib/adapters/ohos/` for OpenHarmony-specific features
3. **Testing**: Add tests in `entry/src/ohosTest/ets/test/` using the Hypium testing framework
4. **Sample App**: Update examples in `entry/src/main/ets/` to demonstrate features

## Testing Approach

Tests are written using OpenHarmony's Hypium testing framework and are located in `entry/src/ohosTest/ets/test/`. Each test file focuses on specific functionality like HTTP methods, interceptors, or configuration options.

To run tests, use the OpenHarmony DevEco Studio testing environment or command-line tools.