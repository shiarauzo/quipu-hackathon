/// <reference types="vite/client" />

declare module "virtual:rules-document" {
  const document: ReturnType<typeof import("../scripts/rules-document.ts").compileRulesDocument>;
  export default document;
}
