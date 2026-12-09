import { CategoryTreeNode } from "@/types/api";

export interface FlatCategory {
  id: string;
  name: string;
  depth: number;
  path: string[];
}

export function flattenCategoryTree(
  nodes: CategoryTreeNode[],
  depth = 0,
  parentPath: string[] = []
): FlatCategory[] {
  return nodes.flatMap((node) => {
    const path = [...parentPath, node.name];
    return [
      { id: node.id, name: node.name, depth, path },
      ...flattenCategoryTree(node.children, depth + 1, path)
    ];
  });
}

export function countCategoryTree(nodes: CategoryTreeNode[]): number {
  return nodes.reduce(
    (total, node) => total + 1 + countCategoryTree(node.children),
    0
  );
}
