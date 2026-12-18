import { isAbsolute, relative, resolve, sep } from "node:path";

/** Whether `path` is `root` or inside it, after resolving both. */
export function inside(root: string, path: string): boolean {
  const rel = relative(resolve(root), resolve(path));
  return (
    rel === "" ||
    (!rel.startsWith(`..${sep}`) && rel !== ".." && !isAbsolute(rel))
  );
}
