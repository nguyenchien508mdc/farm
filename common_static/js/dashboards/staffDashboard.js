import { importModules } from '/static/js/utils/importModules.js';

let createInfoWidget, createWidgetGrid, createChartWidget, safeFetch;

export async function renderStaffDashboard() {
  await importModules([
      {
        path:'/static/js/components/widgetComponent.js',
        assign: m => {
          createInfoWidget = m.createInfoWidget;
          createWidgetGrid = m.createWidgetGrid;
          createChartWidget = m.createChartWidget;
          safeFetch = m.safeFetch;
        }
      }
    ]);

  root.innerHTML = '';
  const grid = createWidgetGrid();

  const widgets = [
    {
      icon: 'fa-calendar-day',
      label: 'Công việc hôm nay',
      value: await safeFetch('/api/operations/tasks/today/', d => d.count),
      color: 'primary'
    },
    {
      icon: 'fa-seedling',
      label: 'Cây trồng đang theo dõi',
      value: await safeFetch('/api/crop/crops/current_farm/', d => d.count),
      color: 'success'
    },
    {
      icon: 'fa-cow',
      label: 'Vật nuôi hiện tại',
      value: await safeFetch('/api/livestock/animals/current_farm/', d => d.count),
      color: 'warning'
    },
    {
      icon: 'fa-boxes-stacked',
      label: 'Tồn kho vật tư',
      value: await safeFetch('/api/inventory/items/current_farm/', d => d.total_quantity),
      color: 'secondary'
    },
    {
      icon: 'fa-wheat-awn',
      label: 'Thu hoạch gần đây',
      value: await safeFetch('/api/harvest/recent/', d => d.total),
      color: 'info'
    },
    {
      icon: 'fa-droplet',
      label: 'Tưới & Bón gần nhất',
      value: await safeFetch('/api/operations/irrigation-fertilization/recent/', d => `${d.irrigation} / ${d.fertilization}`),
      color: 'success'
    }
  ];

  widgets.forEach(item => {
    const card = createInfoWidget(item);
    const col = document.createElement('div');
    col.className = 'col';
    col.appendChild(card);
    grid.appendChild(col);
  });

  root.appendChild(grid);

  // Biểu đồ hiệu suất hoặc năng suất (placeholder)
  const chart = createChartWidget('Tỉ lệ hoàn thành công việc theo tuần', 'taskPerformanceChart');
  root.appendChild(chart);
}
