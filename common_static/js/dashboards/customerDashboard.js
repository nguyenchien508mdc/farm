import { importModules } from '/static/js/utils/importModules.js';

let createInfoWidget, createWidgetGrid, createChartWidget, safeFetch;

export async function renderCustomerDashboard() {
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
      icon: 'fa-cart-shopping',
      label: 'Sản phẩm trong giỏ',
      value: await safeFetch('/api/cart/current/', d => d.items.length),
      color: 'primary'
    },
    {
      icon: 'fa-box',
      label: 'Đơn hàng gần nhất',
      value: await safeFetch('/api/sales/orders/latest/', d => d?.status || 'Chưa có'),
      color: 'success'
    },
    {
      icon: 'fa-ticket',
      label: 'Ưu đãi đang có',
      value: await safeFetch('/api/sales/vouchers/active/', d => d.length),
      color: 'info'
    },
    {
      icon: 'fa-star',
      label: 'Đánh giá đã gửi',
      value: await safeFetch('/api/sales/reviews/my/', d => d.length),
      color: 'warning'
    },
    {
      icon: 'fa-boxes',
      label: 'Tổng số đơn đã đặt',
      value: await safeFetch('/api/sales/orders/history/', d => d.length),
      color: 'secondary'
    },
  ];

  widgets.forEach(item => {
    const card = createInfoWidget(item);
    const col = document.createElement('div');
    col.className = 'col';
    col.appendChild(card);
    grid.appendChild(col);
  });

  root.appendChild(grid);

  // Thêm biểu đồ đề xuất sản phẩm (placeholder)
  const chart = createChartWidget('Sản phẩm đề xuất theo lịch sử mua hàng', 'recommendChart');
  root.appendChild(chart);
}
