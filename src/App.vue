<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { AgGridVue } from 'ag-grid-vue3';
import { ModuleRegistry, AllCommunityModule, themeAlpine } from 'ag-grid-community';
import { TreeDataModule } from 'ag-grid-enterprise';
import { TreeStore } from './TreeStore';
import type { ColDef, GridApi, GetDataPath } from 'ag-grid-community';
import type { FormData, TreeItem } from './TreeStore.types';

ModuleRegistry.registerModules([AllCommunityModule, TreeDataModule]);

const theme = themeAlpine;

const items: TreeItem[] = [
  { id: 1, parent: null, label: 'Айтем 1' },
  { id: '91064cee', parent: 1, label: 'Айтем 2' },
  { id: 3, parent: 1, label: 'Айтем 3' },
  { id: 4, parent: '91064cee', label: 'Айтем 4' },
  { id: 5, parent: '91064cee', label: 'Айтем 5' },
  { id: 6, parent: '91064cee', label: 'Айтем 6' },
  { id: 7, parent: 4, label: 'Айтем 7' },
  { id: 8, parent: 4, label: 'Айтем 8' },
];

const store = new TreeStore(items);
const rowData = ref<TreeItem[]>([]);
const gridApi = ref<GridApi | null>(null);

const showModal = ref(false);
const modalMode = ref<'add' | 'edit'>('add');
const modalTitle = ref('Добавить элемент');
const form = ref<FormData>({ id: '', label: '', parent: null });
const editingId = ref<string | number | null>(null);

const columnDefs: ColDef[] = [
  {
    headerName: '№ п/п',
    valueGetter: (params) => (params.node?.rowIndex ?? 0) + 1,
    width: 80,
    sortable: false,
    filter: false,
  },
  {
    headerName: 'Категория',
    valueGetter: (params) => {
      const id = params.data?.id;

      if (id !== undefined && store.getChildren(id).length > 0) {
        return 'Группа';
      }

      return 'Элемент';
    },
    width: 120,
  },
  { headerName: 'ID', field: 'id', width: 150 },
  { headerName: 'Label', field: 'label', width: 200 },
  { headerName: 'Parent', field: 'parent', width: 150 },
  {
    headerName: 'Действия',
    cellRenderer: (params: any) => {
      const container = document.createElement('div');
      container.style.display = 'flex';
      container.style.gap = '4px';

      const editBtn = document.createElement('button');
      editBtn.textContent = '✏️';
      editBtn.title = 'Редактировать';
      editBtn.addEventListener('click', () => openEditModal(params.data));

      const deleteBtn = document.createElement('button');
      deleteBtn.textContent = '🗑️';
      deleteBtn.title = 'Удалить';
      deleteBtn.addEventListener('click', () => {
        if (confirm('Удалить элемент и все дочерние?')) {
          store.removeItem(params.data.id);
          refreshData();
        }
      });

      container.appendChild(editBtn);
      container.appendChild(deleteBtn);

      return container;
    },
    width: 100,
    sortable: false,
    filter: false,
  },
];

const autoGroupColumnDef = {
  headerName: 'Название',
  field: 'label',
  cellRendererParams: { suppressCount: true },
};

const getDataPath: GetDataPath = (data: TreeItem) => {
  return store
    .getAllParents(data.id)
    .reverse()
    .map((item) => `id_${item.id}`);
};

const getRowId = (params: { data: TreeItem }) => `id_${params.data.id}`;

const onGridReady = (params: { api: GridApi }) => {
  gridApi.value = params.api;
};

const refreshData = () => {
  rowData.value = [...store.getAll()];
};

const openAddModal = () => {
  modalMode.value = 'add';
  modalTitle.value = 'Добавить элемент';

  form.value = { id: '', label: '', parent: null };

  editingId.value = null;
  showModal.value = true;
};

const openEditModal = (item: TreeItem) => {
  modalMode.value = 'edit';
  modalTitle.value = 'Редактировать элемент';

  form.value = {
    id: item.id,
    label: String(item.label ?? ''),
    parent: item.parent,
  };

  editingId.value = item.id;
  showModal.value = true;
};

const saveItem = () => {
  if (!form.value.id || !form.value.label) {
    alert('ID и Label обязательны');

    return;
  }

  if (modalMode.value === 'add') {
    store.addItem({ ...form.value, parent: form.value.parent || null });
  } else {
    store.updateItem({ ...form.value, parent: form.value.parent || null });
  }

  refreshData();
  closeModal();
};

const closeModal = () => {
  showModal.value = false;
};

onMounted(() => {
  refreshData();
});
</script>

<template>
  <div class="app-container">
    <div class="toolbar">
      <button @click="openAddModal">Добавить</button>
    </div>

    <ag-grid-vue
      :theme="theme"
      style="width: 100%; height: 500px"
      :columnDefs="columnDefs"
      :rowData="rowData"
      :treeData="true"
      :getDataPath="getDataPath"
      :getRowId="getRowId"
      :groupDefaultExpanded="0"
      :autoGroupColumnDef="autoGroupColumnDef"
      @grid-ready="onGridReady"
    />

    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal">
        <h3>{{ modalTitle }}</h3>
        <label>
          ID:
          <input v-model="form.id" :disabled="modalMode === 'edit'" />
        </label>
        <label>
          Label:
          <input v-model="form.label" />
        </label>
        <label>
          Parent:
          <select v-model="form.parent">
            <option :value="null">— Корень —</option>
            <option v-for="item in store.getAll()" :key="item.id" :value="item.id">
              {{ item.label }} ({{ item.id }})
            </option>
          </select>
        </label>
        <div class="modal-actions">
          <button @click="saveItem">Сохранить</button>
          <button @click="closeModal">Отмена</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
.app-container {
  padding: 16px;
  font-family: Arial, sans-serif;
}

.toolbar {
  margin-bottom: 12px;
}

.toolbar button {
  padding: 6px 16px;
  font-size: 14px;
  cursor: pointer;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  width: 350px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.modal h3 {
  margin: 0;
}

.modal label {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 14px;
}

.modal input,
.modal select {
  padding: 6px;
  font-size: 14px;
}

.modal-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.modal-actions button {
  padding: 6px 14px;
  cursor: pointer;
}
</style>
