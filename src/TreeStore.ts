import { TreeItem } from './TreeStore.types';

export class TreeStore {
  private items: TreeItem[];
  private itemsMap: Map<string | number, TreeItem>;
  private childrenMap: Map<string | number | null, TreeItem[]>;

  constructor(items: TreeItem[]) {
    this.items = [...items];
    this.itemsMap = new Map();
    this.childrenMap = new Map();

    for (const item of items) {
      this.itemsMap.set(item.id, item);

      const parentKey = item.parent;

      if (!this.childrenMap.has(parentKey)) {
        this.childrenMap.set(parentKey, []);
      }

      this.childrenMap.get(parentKey)!.push(item);
    }
  }

  getAll(): TreeItem[] {
    return this.items;
  }

  getItem(id: string | number): TreeItem | undefined {
    return this.itemsMap.get(id);
  }

  getChildren(id: string | number): TreeItem[] {
    return this.childrenMap.get(id) ?? [];
  }

  getAllChildren(id: string | number): TreeItem[] {
    const result: TreeItem[] = [];
    const stack = [...this.getChildren(id)];

    while (stack.length > 0) {
      const item = stack.pop()!;

      result.push(item);

      const children = this.childrenMap.get(item.id);

      if (children) {
        stack.push(...children);
      }
    }

    return result;
  }

  getAllParents(id: string | number): TreeItem[] {
    const result: TreeItem[] = [];
    let current = this.itemsMap.get(id);

    while (current) {
      result.push(current);

      if (current.parent === null) {
        break;
      }

      current = this.itemsMap.get(current.parent);
    }

    return result;
  }

  addItem(item: TreeItem): void {
    this.items.push(item);
    this.itemsMap.set(item.id, item);

    const parentKey = item.parent;

    if (!this.childrenMap.has(parentKey)) {
      this.childrenMap.set(parentKey, []);
    }

    this.childrenMap.get(parentKey)!.push(item);
  }

  removeItem(id: string | number): void {
    const item = this.itemsMap.get(id);

    if (!item) {
      return;
    }

    const descendants = this.getAllChildren(id);
    const idsToRemove = new Set([id, ...descendants.map((d) => d.id)]);

    for (const rid of idsToRemove) {
      this.itemsMap.delete(rid);
    }

    for (const [parentKey, children] of this.childrenMap.entries()) {
      this.childrenMap.set(
        parentKey,
        children.filter((c) => !idsToRemove.has(c.id)),
      );
    }

    for (const [parentKey, children] of this.childrenMap.entries()) {
      if (children.length === 0) {
        this.childrenMap.delete(parentKey);
      }
    }

    this.items = this.items.filter((i) => !idsToRemove.has(i.id));
  }

  updateItem(updatedItem: TreeItem): void {
    const oldItem = this.itemsMap.get(updatedItem.id);

    if (!oldItem) {
      return;
    }

    if (oldItem.parent !== updatedItem.parent) {
      const oldChildren = this.childrenMap.get(oldItem.parent);

      if (oldChildren) {
        this.childrenMap.set(
          oldItem.parent,
          oldChildren.filter((c) => c.id !== updatedItem.id),
        );

        if (this.childrenMap.get(oldItem.parent)!.length === 0) {
          this.childrenMap.delete(oldItem.parent);
        }
      }

      if (!this.childrenMap.has(updatedItem.parent)) {
        this.childrenMap.set(updatedItem.parent, []);
      }
      this.childrenMap.get(updatedItem.parent)!.push(updatedItem);
    }

    this.itemsMap.set(updatedItem.id, updatedItem);

    const index = this.items.findIndex((i) => i.id === updatedItem.id);

    if (index !== -1) {
      this.items[index] = updatedItem;
    }
  }
}
