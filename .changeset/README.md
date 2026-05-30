# Changesets

This folder is managed by [Changesets](https://github.com/changesets/changesets).

Add a changeset for any user-facing change:

```bash
npx changeset
```

Pick the bump type (patch / minor / major) and write a short summary. On merge
to `main`, the release workflow opens (or updates) a "Version Packages" PR that
applies the bumps and updates `CHANGELOG.md`; merging that PR publishes to npm.
