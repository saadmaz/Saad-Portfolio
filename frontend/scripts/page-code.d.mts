export function pageCodeFinder(input: {
  app: string;
  manifest: Record<string, { file: string; isEntry?: boolean; imports?: string[] }>;
}): (routePath: string) => string[];
