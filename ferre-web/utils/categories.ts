import { CategoryTreeNode } from "@/types/api";

export interface FlatCategory {
  id: string;
  name: string;
  depth: number;
}

export function flattenCategoryTree(
  nodes: CategoryTreeNode[],
  depth = 0
): FlatCategory[] {
  return nodes.flatMap((node) => [
    { id: node.id, name: node.name, depth },
    ...flattenCategoryTree(node.children, depth + 1)
  ]);
}

export function countCategoryTree(nodes: CategoryTreeNode[]): number {
  return nodes.reduce(
    (total, node) => total + 1 + countCategoryTree(node.children),
    0
  );
}
