/**
 * charts.js
 * Module render biểu đồ sử dụng Chart.js (UMD)
 * Giả định Chart.js đã được load global qua <script src="...chart.umd.min.js">
 */

/**
 * Render biểu đồ tròn (Pie / Doughnut)
 * @param {string} elementId - ID của canvas
 * @param {Object[]} data - Dữ liệu dạng [{ label, value, color }]
 */
export function renderPieChart(elementId, data = []) {
  const ctx = document.getElementById(elementId);
  if (!ctx) return;

  const existing = Chart.getChart(ctx);
  if (existing) existing.destroy();

  if (!data.length) {
    ctx.parentElement.innerHTML = `<p class="text-muted text-center">Chưa có dữ liệu biểu đồ</p>`;
    return;
  }

  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: data.map(d => d.label),
      datasets: [
        {
          data: data.map(d => d.value),
          backgroundColor: data.map(d => d.color || getRandomColor()),
          borderWidth: 1
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'bottom' },
        tooltip: { callbacks: { label: ctx => `${ctx.label}: ${ctx.parsed}` } }
      }
    }
  });
}

/**
 * Render biểu đồ cột (Bar)
 * @param {string} elementId - ID của canvas
 * @param {Object[]} data - Dữ liệu dạng [{ label, value, color }]
 */
export function renderBarChart(elementId, data = []) {
  const ctx = document.getElementById(elementId);
  if (!ctx) return;

  const existing = Chart.getChart(ctx);
  if (existing) existing.destroy();

  if (!data.length) {
    ctx.parentElement.innerHTML = `<p class="text-muted text-center">Chưa có dữ liệu biểu đồ</p>`;
    return;
  }

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: data.map(d => d.label),
      datasets: [
        {
          label: 'Giá trị',
          data: data.map(d => d.value),
          backgroundColor: data.map(d => d.color || '#007bff')
        }
      ]
    },
    options: {
      responsive: true,
      scales: {
        y: { beginAtZero: true }
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ctx => `${ctx.dataset.label}: ${ctx.parsed.y}`
          }
        }
      }
    }
  });
}

/**
 * Render biểu đồ đường (Line)
 * @param {string} elementId - ID của canvas
 * @param {Object[]} data - Dữ liệu dạng [{ x, y }]
 */
export function renderLineChart(elementId, data = []) {
  const ctx = document.getElementById(elementId);
  if (!ctx) return;

  const existing = Chart.getChart(ctx);
  if (existing) existing.destroy();

  if (!data.length) {
    ctx.parentElement.innerHTML = `<p class="text-muted text-center">Chưa có dữ liệu biểu đồ</p>`;
    return;
  }

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.map(d => d.x),
      datasets: [
        {
          label: 'Giá trị',
          data: data.map(d => d.y),
          borderColor: '#36A2EB',
          backgroundColor: 'rgba(54,162,235,0.2)',
          tension: 0.3,
          fill: true
        }
      ]
    },
    options: {
      responsive: true,
      scales: {
        y: { beginAtZero: true }
      },
      plugins: {
        legend: { position: 'top' },
        tooltip: {
          callbacks: {
            label: ctx => `${ctx.dataset.label}: ${ctx.formattedValue}`
          }
        }
      }
    }
  });
}

/** Hàm tiện ích tạo màu ngẫu nhiên */
function getRandomColor() {
  const letters = '0123456789ABCDEF';
  let color = '#';
  for (let i = 0; i < 6; i++) color += letters[Math.floor(Math.random() * 16)];
  return color;
}

/**
 * Render biểu đồ Doughnut (vòng tròn)
 * @param {string} elementId - ID của canvas
 * @param {Object[]} data - Dữ liệu dạng [{ label, value, color }]
 * @param {Object} options - Tuỳ chọn bổ sung Chart.js
 */
export function renderDoughnutChart(elementId, data = [], options = {}) {
  const ctx = document.getElementById(elementId);
  if (!ctx) return;

  const existing = Chart.getChart(ctx);
  if (existing) existing.destroy();

  if (!data.length) {
    ctx.parentElement.innerHTML = `<p class="text-muted text-center">Chưa có dữ liệu biểu đồ</p>`;
    return;
  }

  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: data.map(d => d.label),
      datasets: [
        {
          data: data.map(d => d.value),
          backgroundColor: data.map(d => d.color || getRandomColor()),
          borderWidth: 1
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'bottom' },
        tooltip: { callbacks: { label: ctx => `${ctx.label}: ${ctx.parsed}` } }
      },
      ...options // merge các tuỳ chọn bổ sung nếu cần
    }
  });
}
