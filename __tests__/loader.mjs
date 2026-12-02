import { existsSync } from "node:fs";

export async function resolve(specifier, context, nextResolve) {
    if (specifier.startsWith(".") && context.parentURL?.startsWith("file:") && !/\.[cm]?js$/.test(specifier)) {
        const candidate = new URL(`${specifier}.js`, context.parentURL);

        if (existsSync(candidate)) {
            return nextResolve(candidate.href, context);
        }
    }

    return nextResolve(specifier, context);
}
