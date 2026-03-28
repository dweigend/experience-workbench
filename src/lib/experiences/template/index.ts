// Role: kernel-entry
// Audience: fix-only
// Builder: hidden
//
// Responsibility:
// Re-export the public manifest only.
//
// Keep this file trivial so the template entrypoint stays stable while the
// internal structure evolves. No layer logic belongs here.

// Imports

export { manifest } from "./manifest";
