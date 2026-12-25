// Lets Node run the TypeScript sources directly by resolving the "@/" import alias from tsconfig.json.
import { registerHooks } from "node:module";

const src = new URL("../src/", import.meta.url);

registerHooks({
  resolve: (specifier, context, next) =>
    specifier.startsWith("@/") ? next(new URL(`${specifier.slice(2)}.ts`, src).href, context) : next(specifier, context),
});
