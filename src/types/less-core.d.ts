/** Less without its browser or Node front end (neither runs inside a worker). */
declare module "less/lib/less/index.js" {
  interface LessEnvironment {
    encodeBase64: (text: string) => string;
    mimeLookup: (filename: string) => string;
    charsetLookup: (mime: string) => string;
    getSourceMapGenerator: () => unknown;
  }

  interface LessCore {
    PluginLoader?: new () => object;
    render: (input: string, options: object) => Promise<{ css: string }>;
  }

  export default function createLess(environment: LessEnvironment, fileManagers: object[]): LessCore;
}
