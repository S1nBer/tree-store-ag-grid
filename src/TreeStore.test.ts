import { describe, it, expect, beforeEach } from 'vitest';
import { TreeStore } from '../src/TreeStore';
import { TreeItem } from './TreeStore.types';

const testItems: TreeItem[] = [
  { id: 1, parent: null, label: 'Item 1' },
  { id: '91064cee', parent: 1, label: 'Item 2' },
  { id: 3, parent: 1, label: 'Item 3' },
  { id: 4, parent: '91064cee', label: 'Item 4' },
  { id: 5, parent: '91064cee', label: 'Item 5' },
  { id: 6, parent: '91064cee', label: 'Item 6' },
  { id: 7, parent: 4, label: 'Item 7' },
  { id: 8, parent: 4, label: 'Item 8' },
];

describe('TreeStore', () => {
  let store: TreeStore;

  beforeEach(() => {
    store = new TreeStore(testItems);
  });

  it('getAll() — возвращает изначальный массив', () => {
    expect(store.getAll()).toEqual(testItems);
  });

  it('getItem(id) — возвращает объект элемента', () => {
    expect(store.getItem(1)).toEqual(testItems[0]);
    expect(store.getItem('91064cee')).toEqual(testItems[1]);
    expect(store.getItem(999)).toBeUndefined();
  });

  it('getChildren(id) — возвращает дочерние элементы', () => {
    expect(store.getChildren(1)).toHaveLength(2);
    expect(store.getChildren('91064cee')).toHaveLength(3);
    expect(store.getChildren(999)).toEqual([]);
  });

  it('getAllChildren(id) — возвращает всех потомков', () => {
    const descendants = store.getAllChildren('91064cee');
    const ids = descendants.map((d) => d.id);

    expect(ids).toContain(4);
    expect(ids).toContain(5);
    expect(ids).toContain(6);
    expect(ids).toContain(7);
    expect(ids).toContain(8);
    expect(descendants).toHaveLength(5);
  });

  it('getAllParents(id) — возвращает цепочку родителей', () => {
    const parents = store.getAllParents(7);
    const ids = parents.map((p) => p.id);

    expect(ids).toEqual([7, 4, '91064cee', 1]);
  });

  it('addItem({...}) — добавляет новый элемент', () => {
    store.addItem({ id: 9, parent: 3, label: 'Item 9' });

    expect(store.getItem(9)).toBeTruthy();
    expect(store.getChildren(3)).toContainEqual(expect.objectContaining({ id: 9 }));
  });

  it('removeItem(id) — удаляет элемент и его потомков', () => {
    store.removeItem('91064cee');

    expect(store.getItem('91064cee')).toBeUndefined();
    expect(store.getItem(4)).toBeUndefined();
    expect(store.getItem(7)).toBeUndefined();
    expect(store.getChildren(1)).toHaveLength(1);
  });

  it('updateItem({...}) — обновляет элемент', () => {
    store.updateItem({ id: 3, parent: '91064cee', label: 'Updated Item 3' });

    const updated = store.getItem(3);

    expect(updated?.label).toBe('Updated Item 3');
    expect(updated?.parent).toBe('91064cee');
    expect(store.getChildren(1)).toHaveLength(1);
    expect(store.getChildren('91064cee')).toContainEqual(expect.objectContaining({ id: 3 }));
  });

  it('смешанные id (числа и строки) работают корректно', () => {
    expect(store.getItem(1)).toBeTruthy();
    expect(store.getItem('91064cee')).toBeTruthy();
  });
});
