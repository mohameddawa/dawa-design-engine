# Package verification

The Package verification workflow tests a real consumer in an isolated temporary directory on Node.js 20 and 22. It installs both a tarball built from the current checkout and the exact public npm release 0.2.0 in separate matrix jobs. Each compiles the same fixture with TypeScript 5.9.3 in strict NodeNext mode and executes the emitted JavaScript against all 16 public functions. No npm publishing credentials are used; install scripts are disabled.

The registry target is intentionally pinned to 0.2.0 for the initial release audit. Update the pin after the next public release is approved. A registry failure can indicate an unavailable release or a network problem; inspect logs before drawing conclusions. Passing this check does not constitute a full security or accessibility audit.

Do not merge this change until the regular CI and all four consumer jobs pass. The next milestone is a browser-native bilingual playground importing the existing ESM engine, with keyboard and responsive checks before public deployment. No new runtime dependency is required for the initial playground.
