// __tests__/register.mjs

import { register } from "node:module";

register("./loader.mjs", import.meta.url);
