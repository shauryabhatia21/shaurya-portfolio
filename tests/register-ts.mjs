import fs from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (
      (specifier.startsWith("./") || specifier.startsWith("../")) &&
      context.parentURL?.startsWith("file:") &&
      !/\.(?:[cm]?[jt]sx?|json|node|css)$/i.test(specifier)
    ) {
      const parentDir = path.dirname(fileURLToPath(context.parentURL));
      const candidateTs = path.resolve(parentDir, `${specifier}.ts`);
      if (fs.existsSync(candidateTs)) {
        return nextResolve(pathToFileURL(candidateTs).href, context);
      }
      const candidateIndexTs = path.resolve(parentDir, specifier, "index.ts");
      if (fs.existsSync(candidateIndexTs)) {
        return nextResolve(pathToFileURL(candidateIndexTs).href, context);
      }
    }
    return nextResolve(specifier, context);
  },
});
