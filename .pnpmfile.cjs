/**
 * sanity-plugin-lucide-icon-picker is unmaintained and imports icons from the
 * `@sanity/icons` root entry, which v5 removed. Give it private copies of the
 * versions it was built for so the studio itself can stay on the latest ones.
 * Its `lucide-react` is raised to match the frontend, so editors can't pick an
 * icon the site is unable to render (v1 dropped brand logos).
 * Remove this file once the plugin is replaced or supports Studio v7.
 */
function readPackage(pkg) {
  if (pkg.name === "sanity-plugin-lucide-icon-picker") {
    for (const [name, range] of [
      ["@sanity/icons", "^3.7.4"],
      ["@sanity/ui", "^3.2.0"],
    ]) {
      delete pkg.peerDependencies[name];
      pkg.dependencies[name] = range;
    }
    pkg.dependencies["lucide-react"] = "^1.96.0";
  }
  return pkg;
}

module.exports = { hooks: { readPackage } };
