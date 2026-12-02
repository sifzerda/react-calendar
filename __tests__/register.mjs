import { registerHooks } from 'node:module';
import { existsSync } from 'node:fs';

// Match Vite's extensionless local JavaScript imports for Node's test runner.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('.') && context.parentURL?.startsWith('file:') && !/\.[cm]?js$/.test(specifier)) {
      const candidate = new URL(`${specifier}.js`, context.parentURL);
      if (existsSync(candidate)) return nextResolve(candidate.href, context);
    }
    return nextResolve(specifier, context);
  },
});
