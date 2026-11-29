import base from "../playwright.config";
export default {...base,testDir:"../tests",testMatch:"service-worker-update.spec.ts",webServer:undefined,outputDir:"./sw-update-results"};
