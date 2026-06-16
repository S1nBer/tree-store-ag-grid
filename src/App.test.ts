import { describe, it, expect, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import App from './App.vue';

vi.mock('ag-grid-vue3', () => ({
  AgGridVue: {
    name: 'AgGridVue',
    template: '<div class="ag-grid-mock"><slot /></div>',
    props: [
      'theme',
      'columnDefs',
      'rowData',
      'treeData',
      'getDataPath',
      'getRowId',
      'groupDefaultExpanded',
      'autoGroupColumnDef',
    ],
  },
}));

describe('App.vue', () => {
  it('монтируется без ошибок', () => {
    const wrapper = mount(App);

    expect(wrapper.exists()).toBe(true);
  });

  it('содержит кнопку "Добавить"', () => {
    const wrapper = mount(App);

    expect(wrapper.find('button').text()).toBe('Добавить');
  });

  it('открывает модальное окно при клике на "Добавить"', async () => {
    const wrapper = mount(App);

    await wrapper.find('button').trigger('click');

    expect(wrapper.find('.modal').exists()).toBe(true);
  });

  it('закрывает модальное окно при клике на "Отмена"', async () => {
    const wrapper = mount(App);

    await wrapper.find('button').trigger('click');

    expect(wrapper.find('.modal').exists()).toBe(true);

    const cancelBtn = wrapper.findAll('.modal-actions button').find((b) => b.text() === 'Отмена');

    await cancelBtn!.trigger('click');

    expect(wrapper.find('.modal').exists()).toBe(false);
  });

  it('закрывает модальное окно при клике на оверлей', async () => {
    const wrapper = mount(App);

    await wrapper.find('button').trigger('click');

    expect(wrapper.find('.modal').exists()).toBe(true);

    await wrapper.find('.modal-overlay').trigger('click');

    expect(wrapper.find('.modal').exists()).toBe(false);
  });
});
