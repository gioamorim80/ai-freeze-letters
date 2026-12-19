/** Module boundary rules (see AGENTS.md and docs/adr/0001-modular-monolith.md). */
module.exports = {
  forbidden: [
    {
      name: "no-reaching-into-other-modules",
      comment: "Modules talk only through their index.ts. Import @/modules/<name>, never its core/adapters/data.",
      severity: "error",
      from: { path: "^src/modules/([^/]+)/" },
      to: { path: "^src/modules/([^/]+)/(?!index\\.ts$)", pathNot: "^src/modules/$1/" },
    },
    {
      name: "app-uses-public-entry-only",
      comment: "The app wires modules through their public entry point only.",
      severity: "error",
      from: { path: "^src/app/" },
      to: { path: "^src/modules/[^/]+/(?!index\\.ts$)" },
    },
    {
      name: "shared-depends-on-no-module",
      severity: "error",
      from: { path: "^src/shared/" },
      to: { path: "^src/modules/" },
    },
    { name: "no-cycles", severity: "error", from: {}, to: { circular: true } },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    tsConfig: { fileName: "tsconfig.json" },
    tsPreCompilationDeps: true,
    exclude: { path: "\\.test\\.ts$" },
  },
};
