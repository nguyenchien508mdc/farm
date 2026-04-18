// static/js/dashboard.js
import {
  getApiAll, loadApi, loadFarm, loadCrop, loadAnimal, loadFarmDocument, loadMembership,
  loadCropStage, loadCropType, loadFieldMonitoring, loadHarvest, loadCategory, loadItem,
  loadStorage, loadSupplier, loadTransaction, loadAnimalType, loadBreed, loadNotification,
  loadCareActivity, loadCarePlan, loadTask, loadTaskAttachment, loadTaskCategory, loadTaskReport,
  loadApprovalRequest, loadUser
} from "/static/js/utils/getAllApi.js";

import { getUserContext } from "/static/js/authHelper.js";

// Thêm Chart.js cho biểu đồ
// import Chart from 'chart.js/auto';

export async function initDashboard(root) {
  // Khởi tạo dữ liệu
  const allApi = await getApiAll();
  const api = await loadApi(allApi);
  const user = await getUserContext();

  const userInfo = user.currentUser;
  const userInFarmId = user.currentFarmId;
  const userRole = user.role;
  const userRoleInfarm = user.member?.role || null;
  let isStaffOrAdmin = user.isStaffOrAdmin && !userInFarmId;

  if (userRole === "admin") {
    isStaffOrAdmin = true
  }
  let selectedFarmId = userInFarmId;
  let currentFarmType = 'mixed'; // Mặc định

  // Tạo container trực tiếp
  const dashboardContent = document.createElement('div');
  dashboardContent.className = 'dashboard-content';

  // Tạo các section container
  const farmSelectorSection = document.createElement('div');
  farmSelectorSection.id = 'farm-selector-section';
  farmSelectorSection.className = 'row mb-4';
  farmSelectorSection.style.display = isStaffOrAdmin ? 'block' : 'none';

  const farmSelectorContainer = document.createElement('div');
  farmSelectorContainer.className = 'col-12';
  farmSelectorSection.appendChild(farmSelectorContainer);

  // Tạo các section chính
  const quickStatsSection = createSection('📈 Thông tin', 'quick-stats');
  const tasksAlertsRow = createRow();
  const todayTasksCol = createColumn('col-md-6');
  todayTasksCol.appendChild(createSection('✅ Công việc hôm nay', 'today-tasks'));
  const alertsCol = createColumn('col-md-6');
  alertsCol.appendChild(createSection('⚠️ Vấn đề', 'alerts-center'));
  tasksAlertsRow.appendChild(todayTasksCol);
  tasksAlertsRow.appendChild(alertsCol);

  const progressSection = createSection('⏳ Tiến độ', 'progress-timeline');

  const focusInventoryRow = createRow();
  const mainFocusCol = createColumn('col-md-6');
  mainFocusCol.appendChild(createSection('🎯 Đối tượng chính', 'main-focus-area'));
  const inventoryCol = createColumn('col-md-6');
  inventoryCol.appendChild(createSection('📦 Tài nguyên', 'inventory-resources'));
  focusInventoryRow.appendChild(mainFocusCol);
  focusInventoryRow.appendChild(inventoryCol);

  const specializedRow = createRow(); // Hàng chuyên biệt theo loại farm
  specializedRow.id = 'specialized-content-row';

  const chartsSection = createSection('📈 Biểu đồ phân tích', 'charts-area');

  // const performanceSection = createSection('📊 Hiệu quả hoạt động', 'performance-metrics');

  // Thêm tất cả vào root
  dashboardContent.appendChild(createHeader());
  dashboardContent.appendChild(farmSelectorSection);
  dashboardContent.appendChild(quickStatsSection);
  dashboardContent.appendChild(tasksAlertsRow);
  dashboardContent.appendChild(progressSection);
  dashboardContent.appendChild(focusInventoryRow);
  dashboardContent.appendChild(specializedRow); // Thêm hàng chuyên biệt
  dashboardContent.appendChild(chartsSection);
  // dashboardContent.appendChild(performanceSection);

  root.appendChild(dashboardContent);

  // Tạo container elements
  const farmSelector = farmSelectorContainer;
  const statsContainer = quickStatsSection.querySelector('#quick-stats');
  const alertsContainer = alertsCol.querySelector('#alerts-center');
  const todayTasksContainer = todayTasksCol.querySelector('#today-tasks');
  const progressContainer = progressSection.querySelector('#progress-timeline');
  const mainFocusContainer = mainFocusCol.querySelector('#main-focus-area');
  const inventoryContainer = inventoryCol.querySelector('#inventory-resources');
  const specializedContainer = specializedRow;
  const chartsContainer = chartsSection.querySelector('#charts-area');
  // const performanceContainer = performanceSection.querySelector('#performance-metrics');

  // Hiển thị selector farm cho admin/staff
  if (isStaffOrAdmin && farmSelector) {
    await renderFarmSelector(farmSelector, api, selectedFarmId);
    const selectElement = farmSelector.querySelector('select');
    if (selectElement) {
      selectElement.addEventListener('change', async (e) => {
        selectedFarmId = parseInt(e.target.value);
        await loadDashboardData(selectedFarmId);
      });
    }
  }

  // Tải dữ liệu dashboard ban đầu
  await loadDashboardData(selectedFarmId);

  // ========== HELPER FUNCTIONS ==========

  function createHeader() {
    const header = document.createElement('div');
    header.className = 'row mb-4';
    header.innerHTML = `
      <div class="col-12">
        <h1 class="h3">📊 Dashboard Quản lý trang trại</h1>
        <p class="text-muted">Tổng quan toàn diện về hoạt động trang trại</p>
      </div>
    `;
    return header;
  }

  function createSection(title, id) {
    const section = document.createElement('div');
    section.className = 'row mb-4';
    section.innerHTML = `
      <div class="col-12">
        <h2 class="h5 mb-3">${title}</h2>
        <div id="${id}"></div>
      </div>
    `;
    return section;
  }

  function createRow() {
    const row = document.createElement('div');
    row.className = 'row mb-4';
    return row;
  }

  function createColumn(className) {
    const col = document.createElement('div');
    col.className = className;
    return col;
  }

  async function loadDashboardData(farmId) {
    try {
      // Hiển thị loading
      showLoading();

      // Tải tất cả dữ liệu song song
      const [
        farmData,
        crops,
        animals,
        documents,
        memberships,
        cropStages,
        harvests,
        inventoryItems,
        suppliers,
        transactions,
        tasks,
        taskReports,
        careActivities,
        carePlans,
        notifications,
        approvalRequests,
        fieldMonitorings,
        cropTypes,
        animalTypes
      ] = await Promise.all([
        loadFarm(api, { id: farmId }, 1, 1),
        loadCrop(api, { farm_id: farmId }, 1, 1000),
        loadAnimal(api, { farm_id: farmId }, 1, 1000),
        loadFarmDocument(api, { farm_id: farmId }, 1, 1000),
        loadMembership(api, { farm_id: farmId }, 1, 1000),
        loadCropStage(api, { farm_id: farmId }, 1, 1000),
        loadHarvest(api, { farm_id: farmId }, 1, 1000),
        loadItem(api, { farm_id: farmId }, 1, 1000),
        loadSupplier(api, { farm_id: farmId }, 1, 1000),
        loadTransaction(api, { farm_id: farmId }, 1, 1000),
        loadTask(api, { farm_id: farmId }, 1, 1000),
        loadTaskReport(api, { farm_id: farmId }, 1, 1000),
        loadCareActivity(api, { farm_id: farmId }, 1, 1000),
        loadCarePlan(api, { farm_id: farmId }, 1, 1000),
        loadNotification(api, { farm_id: farmId }, 1, 1000),
        loadApprovalRequest(api, { farm_id: farmId }, 1, 1000),
        loadFieldMonitoring(api, { farm_id: farmId }, 1, 1000),
        loadCropType(api, { farm_id: farmId }, 1, 1000),
        loadAnimalType(api, { farm_id: farmId }, 1, 1000)
      ]);

      const farm = farmData?.data?.[0] || {};
      currentFarmType = farm.farm_type || 'mixed';

      // Xử lý và hiển thị dữ liệu theo loại trang trại
      renderQuickStats(farm, crops, animals, tasks, inventoryItems, harvests);
      renderAlertsCenter(documents, tasks, cropStages, inventoryItems, animals, crops);
      renderTodayTasks(tasks, careActivities, userInfo.id);

      // Render nội dung theo loại farm
      if (currentFarmType === 'plant') {
        renderProgressTimelineForPlant(crops, harvests);
        renderSpecializedForPlant(crops, cropStages, cropTypes);
      } else if (currentFarmType === 'livestock') {
        renderProgressTimelineForLivestock(animals, harvests);
        renderSpecializedForLivestock(animals, animalTypes);
      } else {
        renderProgressTimelineMixed(crops, animals, harvests);
        renderSpecializedMixed(crops, animals, cropStages);
      }

      renderMainFocusArea(farm, crops, animals, harvests, cropTypes, animalTypes);
      renderInventoryResources(inventoryItems, transactions);
      renderCharts(crops, animals, harvests, farm);
      // renderPerformanceMetrics(harvests, farm, crops, animals, tasks);

      hideLoading();

    } catch (error) {
      console.error('Lỗi tải dashboard:', error);
      hideLoading();
      showError('Không thể tải dữ liệu dashboard');
    }
  }

  // ========== RENDER FUNCTIONS ==========

  async function renderFarmSelector(container, api, selectedId) {
    const farms = await loadFarm(api, {}, 1, 1000);
    const farmSelectHTML = `
      <div class="card">
        <div class="card-body">
          <label for="farm-select" class="form-label">Chọn trang trại</label>
          <select class="form-select" id="farm-select">
            <option value="">Chọn trang trại</option>
            ${farms.data.map(farm => `
              <option value="${farm.id}" ${farm.id === selectedId ? 'selected' : ''}>
                ${farm.name} - ${farm.location} (${getFarmTypeText(farm.farm_type)})
              </option>
            `).join('')}
          </select>
        </div>
      </div>
    `;

    container.innerHTML = farmSelectHTML;
  }

  function renderQuickStats(farm, crops, animals, tasks, inventoryItems, harvests) {
    const today = new Date().toLocaleDateString('en-GB');

    // Tính toán thống kê theo loại farm
    let stats = {
      totalCrops: 0,
      growingCrops: 0,
      totalAnimals: 0,
      healthyAnimals: 0,
      pendingTasks: 0,
      todayTasks: 0,
      lowStockItems: 0,
      totalHarvests: 0,
      recentHarvests: 0
    };

    if (currentFarmType === 'plant' || currentFarmType === 'mixed') {
      stats.totalCrops = crops?.data?.length || 0;
      stats.growingCrops = crops?.data?.filter(c => c.status === 'growing').length || 0;
    }

    if (currentFarmType === 'livestock' || currentFarmType === 'mixed') {
      stats.totalAnimals = animals?.data?.length || 0;
      stats.healthyAnimals = animals?.data?.filter(a => a.status === 'healthy').length || 0;
    }

    // Thống kê chung
    stats.pendingTasks = tasks?.data?.filter(t => t.status === 'pending').length || 0;
    stats.todayTasks = tasks?.data?.filter(t => t.start_date === today).length || 0;
    stats.lowStockItems = inventoryItems?.data?.filter(item =>
      item.current_stock >= item.min_stock_level
    ).length || 0;
    stats.totalHarvests = harvests?.data?.length || 0;
    stats.recentHarvests = harvests?.data?.filter(h => {
      try {
        const harvestDate = new Date(h.harvest_date.split('/').reverse().join('-'));
        const today = new Date();
        const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
        return harvestDate >= thirtyDaysAgo;
      } catch {
        return false;
      }
    }).length || 0;

    // Xác định cards hiển thị theo loại farm
    let cards = [];

    if (currentFarmType === 'plant') {
      cards = [
        {
          title: '🌱 Mục cây trồng',
          value: stats.totalCrops,
          subtitle: `${stats.growingCrops} mục đang phát triển`,
          color: 'success',
          icon: 'fa-seedling'
        },
        {
          title: '📋 Mục công việc',
          value: stats.pendingTasks,
          subtitle: `${stats.todayTasks} việc hôm nay`,
          color: 'warning',
          icon: 'fa-tasks'
        },
        {
          title: '🌾 Mục thu hoạch',
          value: stats.totalHarvests,
          subtitle: `${stats.recentHarvests} trong 30 ngày`,
          color: 'info',
          icon: 'fa-harvest'
        },
        {
          title: '📦 Mục tồn kho',
          value: stats.lowStockItems,
          subtitle: 'Mục còn tồn kho',
          color: stats.lowStockItems > 0 ? 'danger' : 'secondary',
          icon: 'fa-box'
        }
      ];
    } else if (currentFarmType === 'livestock') {
      cards = [
        {
          title: '🐄 Mục vật nuôi',
          value: stats.totalAnimals,
          subtitle: `${stats.healthyAnimals} khỏe mạnh`,
          color: 'primary',
          icon: 'fa-paw'
        },
        {
          title: '📋 Mục công việc',
          value: stats.pendingTasks,
          subtitle: `${stats.todayTasks} việc hôm nay`,
          color: 'warning',
          icon: 'fa-tasks'
        },
        {
          title: '🥩 Mục sản phẩm',
          value: stats.totalHarvests,
          subtitle: `${stats.recentHarvests} trong 30 ngày`,
          color: 'info',
          icon: 'fa-drumstick-bite'
        },
        {
          title: '📦 Mục tồn kho',
          value: stats.lowStockItems,
          subtitle: 'Mục còn tồn kho',
          color: stats.lowStockItems > 0 ? 'danger' : 'secondary',
          icon: 'fa-box'
        }
      ];
    } else {
      cards = [
        {
          title: '🌱 Mục cây trồng',
          value: stats.totalCrops,
          subtitle: `${stats.growingCrops} mục đang phát triển`,
          color: 'success',
          icon: 'fa-seedling'
        },
        {
          title: '🐄 Mục vật nuôi',
          value: stats.totalAnimals,
          subtitle: `${stats.healthyAnimals} Mục khỏe mạnh`,
          color: 'primary',
          icon: 'fa-paw'
        },
        {
          title: '📋 Mục công việc',
          value: stats.pendingTasks,
          subtitle: `${stats.todayTasks} việc hôm nay`,
          color: 'warning',
          icon: 'fa-tasks'
        },
        {
          title: '🌾 Mục thu hoạch',
          value: stats.totalHarvests,
          subtitle: `${stats.recentHarvests} trong 30 ngày`,
          color: 'info',
          icon: 'fa-harvest'
        },
        {
          title: '📦 Mục tồn kho',
          value: stats.lowStockItems,
          subtitle: 'Mục còn tồn kho',
          color: stats.lowStockItems > 0 ? 'danger' : 'secondary',
          icon: 'fa-box'
        }
      ];
    }

    const html = `
      <div class="row">
        ${cards.map(card => `
          <div class="col-lg-3 col-md-6 col-12 mb-3">
            <div class="card stat-card bg-${card.color} text-white">
              <div class="card-body">
                <div class="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 class="card-subtitle">${card.title}</h6>
                    <h2 class="card-title mb-0">${card.value}</h2>
                    <small>${card.subtitle}</small>
                  </div>
                  <i class="fas ${card.icon} fa-2x opacity-75"></i>
                </div>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    statsContainer.innerHTML = html;
  }

  function renderAlertsCenter(documents, tasks, cropStages, inventoryItems, animals, crops) {
    const today = new Date();
    const alerts = [];

    // Kiểm tra tài liệu hết hạn
    documents?.data?.forEach(doc => {
      if (doc.expiry_date) {
        try {
          const expiryDate = new Date(doc.expiry_date.split('/').reverse().join('-'));
          const daysUntilExpiry = Math.floor((expiryDate - today) / (1000 * 60 * 60 * 24));
          if (daysUntilExpiry <= 30 && daysUntilExpiry > 0) {
            alerts.push({
              type: 'warning',
              icon: '📄',
              title: `Tài liệu sắp hết hạn: ${doc.title}`,
              message: `Hết hạn sau ${daysUntilExpiry} ngày`,
              priority: daysUntilExpiry <= 7 ? 'high' : 'medium'
            });
          } else if (daysUntilExpiry < 0) {
            alerts.push({
              type: 'danger',
              icon: '⏰',
              title: `Tài liệu đã hết hạn: ${doc.title}`,
              message: 'Cần gia hạn ngay',
              priority: 'critical'
            });
          }
        } catch (e) {
          console.warn('Không thể parse expiry date:', doc.expiry_date);
        }
      }
    });

    // Kiểm tra công việc quá hạn
    tasks?.data?.forEach(task => {
      if (task.due_date && task.status !== 'completed') {
        try {
          const dueDate = new Date(task.due_date.split('/').reverse().join('-'));
          if (dueDate < today) {
            alerts.push({
              type: 'danger',
              icon: '⏱️',
              title: `Công việc quá hạn: ${task.title}`,
              message: `Phụ trách: ${task.assigned_to?.first_name + " " + task.assigned_to?.last_name || 'Chưa phân công'}`,
              priority: 'high'
            });
          }
        } catch (e) {
          console.warn('Không thể parse due date:', task.due_date);
        }
      }
    });

    // Kiểm tra theo loại farm
    if (currentFarmType === 'plant' || currentFarmType === 'mixed') {
      // Kiểm tra giai đoạn cây trồng chậm tiến độ
      cropStages?.data?.forEach(stage => {
        if (!stage.completed && stage.end_date) {
          try {
            const endDate = new Date(stage.end_date.split('/').reverse().join('-'));
            if (endDate < today) {
              alerts.push({
                type: 'warning',
                icon: '🌱',
                title: `Giai đoạn chậm tiến độ: ${stage.name}`,
                message: 'Cần kiểm tra và xử lý',
                priority: 'medium'
              });
            }
          } catch (e) {
            console.warn('Không thể parse end date:', stage.end_date);
          }
        }
      });

      // Kiểm tra cây trồng có vấn đề
      crops?.data?.forEach(crop => {
        if (['diseased', 'pest', 'nutrient_deficiency', 'water_stress'].includes(crop.status)) {
          alerts.push({
            type: 'danger',
            icon: '🌿',
            title: `Cây trồng có vấn đề: ${crop.variety}`,
            message: `Trạng thái: ${getCropStatusText(crop.status)}`,
            priority: 'high'
          });
        }
      });
    }

    if (currentFarmType === 'livestock' || currentFarmType === 'mixed') {
      // Kiểm tra vật nuôi bệnh
      animals?.data?.forEach(animal => {
        if (animal.status === 'sick') {
          alerts.push({
            type: 'danger',
            icon: '🐖',
            title: `Vật nuôi bị bệnh: ${animal.identification_number}`,
            message: `Giống: ${animal.breed?.name || 'Không xác định'}`,
            priority: 'high'
          });
        }
      });
    }

    // Kiểm tra tồn kho thấp
    inventoryItems?.data?.forEach(item => {
      if (item.current_stock <= item.min_stock_level) {
        alerts.push({
          type: 'warning',
          icon: '📦',
          title: `Tồn kho thấp: ${item.name}`,
          message: `Còn ${item.current_stock} ${item.unit} (tối thiểu: ${item.min_stock_level})`,
          priority: 'medium'
        });
      }
    });

    // Sắp xếp theo độ ưu tiên
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    alerts.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

    const html = `
      <div class="card h-100">
        <div class="card-header d-flex justify-content-between align-items-center">
          <h5 class="mb-0"><i class="fas fa-exclamation-triangle me-2"></i>Trung tâm cảnh báo</h5>
          <span class="badge bg-${alerts.length > 0 ? 'danger' : 'success'}">
            ${alerts.length} cảnh báo
          </span>
        </div>
        <div class="card-body p-0" style="max-height: 400px; overflow-y: auto;">
          ${alerts.length > 0 ? `
            <div class="list-group list-group-flush">
              ${alerts.slice(0, 8).map(alert => `
                <div class="list-group-item list-group-item-action border-start-5 border-start-${alert.type}">
                  <div class="d-flex w-100 justify-content-between align-items-start">
                    <div class="me-3">
                      <span class="fs-5">${alert.icon}</span>
                    </div>
                    <div class="flex-grow-1">
                      <div class="d-flex justify-content-between align-items-center mb-1">
                        <h6 class="mb-0 text-${alert.type}">${alert.title}</h6>
                        <small class="badge bg-${alert.priority === 'critical' ? 'danger' : alert.priority === 'high' ? 'warning' : 'info'}">
                          ${alert.priority === 'critical' ? 'Khẩn cấp' : alert.priority === 'high' ? 'Cao' : 'Trung bình'}
                        </small>
                      </div>
                      <p class="mb-1 small text-muted">${alert.message}</p>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          ` : `
            <div class="text-center p-5">
              <i class="fas fa-check-circle fa-4x text-success mb-3 opacity-50"></i>
              <h5 class="text-muted">Không có cảnh báo nào</h5>
              <p class="text-muted small">Mọi thứ đang hoạt động tốt!</p>
            </div>
          `}
        </div>
      </div>
    `;

    alertsContainer.innerHTML = html;
  }

  function renderTodayTasks(tasks, careActivities, userId) {
    const today = new Date().toLocaleDateString('en-GB');
    const todayTasks = tasks?.data?.filter(task => {
      const startDate = task.start_date;
      const dueDate = task.due_date;

      // Kiểm tra nếu ngày bắt đầu hoặc ngày kết thúc nằm trong ngày hôm nay
      return (startDate <= today && dueDate >= today);
    }) || [];

    const allTodayActivities = [
      ...todayTasks.map(task => ({
        type: 'task',
        icon: '📝',
        title: task.title,
        description: task.description,
        status: task.status,
        assignedTo: task.assigned_to,
        dueDate: task.due_date,
        priority: task.priority,
        id: task.id,
        area: task.area
      }))
    ];

    // Sắp xếp theo độ ưu tiên
    const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
    allTodayActivities.sort((a, b) =>
      priorityOrder[a.priority] - priorityOrder[b.priority]
    );

    const html = `
      <div class="card h-100">
        <div class="card-header">
          <h5 class="mb-0"><i class="fas fa-calendar-day me-2"></i>Cần làm hôm nay</h5>
        </div>
        <div class="card-body p-0" style="max-height: 400px; overflow-y: auto;">
          ${allTodayActivities.length > 0 ? `
            <div class="list-group list-group-flush">
              ${allTodayActivities.slice(0, 10).map(activity => `
                <div class="list-group-item">
                  <div class="d-flex w-100 justify-content-between align-items-start">
                    <div class="me-3">
                      <span class="fs-5">${activity.icon}</span>
                    </div>
                    <div class="flex-grow-1">
                      <div class="d-flex justify-content-between align-items-center mb-1">
                        <h6 class="mb-0">${activity.title}</h6>
                        <span class="badge bg-${activity.priority === 'urgent' ? 'danger' : activity.priority === 'high' ? 'warning' : 'secondary'}">
                          ${getPriorityText(activity.priority)}
                        </span>
                      </div>
                      ${activity.description ? `
                        <p class="mb-1 small text-muted">${activity.description.substring(0, 80)}${activity.description.length > 80 ? '...' : ''}</p>
                      ` : ''}
                      ${activity.area ? `
                        <small class="text-muted"><i class="fas fa-map-marker-alt me-1"></i>${activity.area}</small>
                      ` : ''}
                      ${activity.assignedTo ? `
                        <div class="mt-2">
                          <small class="text-muted">
                            <i class="fas fa-user me-1"></i>
                            ${activity.assignedTo.first_name} ${activity.assignedTo.last_name}
                          </small>
                        </div>
                      ` : ''}
                    </div>
                    <div class="ms-2">
                      <button class="btn btn-sm btn-outline-success" onclick="markAsCompleted(${activity.id}, '${activity.type}')" title="Đánh dấu hoàn thành">
                        <i class="fas fa-check"></i>
                      </button>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          ` : `
            <div class="text-center p-5">
              <i class="fas fa-clipboard-check fa-4x text-muted mb-3 opacity-50"></i>
              <h5 class="text-muted">Không có công việc nào hôm nay</h5>
              <p class="text-muted small">Tận hưởng một ngày làm việc nhẹ nhàng!</p>
            </div>
          `}
        </div>
      </div>
    `;

    todayTasksContainer.innerHTML = html;
  }

  // ========== PROGRESS FUNCTIONS BY FARM TYPE ==========

  function renderProgressTimelineForPlant(crops, harvests) {
    const statusesToFilter = ['growing', 'seedling', 'flowering', 'fruiting', 'diseased', 'pest', 'nutrient_deficiency', 'water_stress', 'fertilized', 'pruned', 'dormant'];
    const filteredCrops = crops?.data?.filter(crop => statusesToFilter.includes(crop.status)) || [];

    // Tính phần trăm tiến độ cho mỗi cây trồng
    const cropProgress = filteredCrops.map(crop => {
      try {
        const plantingDate = new Date(crop.planting_date.split('/').reverse().join('-'));
        const harvestDate = new Date(crop.harvest_date.split('/').reverse().join('-'));
        const today = new Date();

        const totalDuration = harvestDate - plantingDate;
        const elapsedDuration = today - plantingDate;
        const progress = Math.min(Math.max((elapsedDuration / totalDuration) * 100, 0), 100);

        // Tính ngày còn lại
        const daysRemaining = Math.ceil((harvestDate - today) / (1000 * 60 * 60 * 24));

        return {
          name: crop.variety,
          type: crop.croptype?.name || 'Không xác định',
          progress: Math.round(progress),
          daysRemaining: daysRemaining,
          harvestDate: crop.harvest_date,
          area: crop.area
        };
      } catch (e) {
        return null;
      }
    }).filter(Boolean);

    // Sắp xếp theo tiến độ
    cropProgress.sort((a, b) => b.progress - a.progress);

    const html = `
      <div class="card h-100">
        <div class="card-header">
          <h5 class="mb-0"><i class="fas fa-chart-line me-2"></i>Tiến độ cây trồng</h5>
        </div>
        <div class="card-body">
          ${cropProgress.length > 0 ? `
            <div class="row">
              <!-- Cột 1: Tiến độ cây trồng -->
              <div class="col-12 col-md-6 mb-4">
                <div class="h-100" style="max-height: 400px; overflow-y: auto;">
                  ${cropProgress.slice(0, 5).map(crop => `
                    <div class="mb-3">
                      <div class="d-flex justify-content-between mb-1">
                        <div>
                          <strong>${crop.name}</strong>
                          <small class="text-muted ms-2">${crop.type}</small>
                        </div>
                        <div>
                          <span class="badge bg-${crop.progress > 80 ? 'success' : crop.progress > 50 ? 'info' : 'warning'}">
                            ${crop.progress}%
                          </span>
                        </div>
                      </div>
                      <div class="progress" style="height: 20px; background-color: transparent;">
                        <div class="progress-bar ${getProgressBarColor(crop.progress)}" role="progressbar" 
                          style="width: ${crop.progress}%"></div>
                      </div>
                      <div class="d-flex justify-content-between mt-1">
                        <small class="text-muted">${crop.area || 0} ha</small>
                        <small class="text-muted">Còn ${crop.daysRemaining} ngày</small>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>

              <!-- Cột 2: Thu hoạch gần đây -->
              <div class="col-12 col-md-6 mb-4">
                <div class="h-100" style="max-height: 400px; overflow-y: auto;">
                  <div class="border-top pt-3">
                    <h6><i class="fas fa-history me-2"></i>Thu hoạch gần đây</h6>
                    ${harvests?.data?.filter(h => h.harvest_type === 'crop')?.slice(0, 3).length > 0 ? `
                      <div class="list-group">
                        ${harvests.data.filter(h => h.harvest_type === 'crop').slice(0, 3).map(harvest => `
                          <div class="list-group-item border-0 py-2 px-0">
                            <div class="d-flex justify-content-between align-items-center">
                              <div>
                                <strong>${harvest?.crop_type?.name + " - " + harvest.crop?.variety || 'Không xác định'}</strong>
                                <div class="small text-muted">
                                  <span class="badge bg-${harvest.quality === 'high' ? 'success' : harvest.quality === 'medium' ? 'warning' : harvest.quality === 'low' ? 'secondary' : harvest.quality === 'premium' ? 'primary' : 'secondary'} me-2">
                                    ${getHarvestQuality(harvest.quality) || 'Chưa đánh giá'}
                                  </span>
                                  ${harvest.quantity} ${harvest.unit}
                                </div>
                              </div>
                              <span class="badge bg-light text-dark">${harvest.harvest_date}</span>
                            </div>
                          </div>
                        `).join('')}
                      </div>
                    ` : '<p class="text-muted small">Chưa có thu hoạch gần đây</p>'}
                  </div>
                </div>
              </div>
            </div>
          ` : `
            <div class="text-center py-4">
              <i class="fas fa-seedling fa-3x text-muted mb-3 opacity-50"></i>
              <p class="text-muted">Không có cây trồng nào đang phát triển</p>
            </div>
          `}
        </div>
      </div>
    `;

    progressContainer.innerHTML = html;
  }

  function renderProgressTimelineForLivestock(animals, harvests) {
    // Lấy các vật nuôi đang nuôi
    const activeAnimals = animals?.data?.filter(animal =>
      ['healthy', 'active'].includes(animal.status)
    ) || [];

    // Phân tích theo giống
    const breedAnalysis = {};
    activeAnimals.forEach(animal => {
      const breed = animal.breed?.name || 'Không xác định';
      if (!breedAnalysis[breed]) {
        breedAnalysis[breed] = {
          count: 0,
          male: 0,
          female: 0,
          averageAge: 0,
          nameAnimal: ""
        };
      }
      breedAnalysis[breed].count++;

      if (animal.gender === 'male') breedAnalysis[breed].male++;
      if (animal.gender === 'female') breedAnalysis[breed].female++;

      // Tính tuổi
      if (animal.birth_date) {
        try {
          const birthDate = new Date(animal.birth_date.split('/').reverse().join('-'));
          const today = new Date();
          const ageInMonths = Math.floor((today - birthDate) / (1000 * 60 * 60 * 24 * 30));
          breedAnalysis[breed].averageAge = ageInMonths;
        } catch (e) {
          console.warn('Không thể parse birth date:', animal.birth_date);
        }
      }
      breedAnalysis[breed].nameAnimal = animal?.animal_type?.name + "-" + animal?.breed?.name;
    });

    const html = `
      <div class="card h-100">
        <div class="card-header">
          <h5 class="mb-0"><i class="fas fa-chart-line me-2"></i>Phân tích vật nuôi</h5>
        </div>
        <div class="card-body">
          ${Object.keys(breedAnalysis).length > 0 ? `
            <div class="row">
              <!-- Cột 1: Phân tích giống vật nuôi -->
              <div class="col-12 col-md-6 mb-4">
                <div class="h-100" style="max-height: 400px; overflow-y: auto;">
                  ${Object.entries(breedAnalysis).slice(0, 5).map(([breed, data]) => `
                    <div class="mb-3">
                      <div class="d-flex justify-content-between mb-1">
                        <div>
                          <strong>${data.nameAnimal}</strong>
                        </div>
                        <div>
                          <span class="badge bg-primary">${data.count} con</span>
                        </div>
                      </div>
                      <div class="d-flex justify-content-between small text-muted">
                        <span>Đực: ${data.male} Mục | Cái: ${data.female} Mục</span>
                        <span>${data.averageAge > 0 ? `~${data.averageAge} tháng` : 'Chưa xác định'}</span>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>

              <!-- Cột 2: Sản phẩm gần đây -->
              <div class="col-12 col-md-6 mb-4">
                <div class="h-100" style="max-height: 400px; overflow-y: auto;">
                  <div class="border-top pt-3">
                    <h6><i class="fas fa-history me-2"></i>Sản phẩm gần đây</h6>
                    ${harvests?.data?.filter(h => h.harvest_type === 'livestock')?.slice(0, 3).length > 0 ? `
                      <div class="list-group">
                        ${harvests.data.filter(h => h.harvest_type === 'livestock').slice(0, 3).map(harvest => `
                          <div class="list-group-item border-0 py-2 px-0">
                            <div class="d-flex justify-content-between align-items-center">
                              <div>
                                <strong>${harvest.animal_type?.name + " - " + harvest?.breed?.name || 'Không xác định'}</strong>
                                <div class="small text-muted">
                                  <span class="badge bg-${harvest.quality === 'high' ? 'success' : harvest.quality === 'medium' ? 'warning' : harvest.quality === 'low' ? 'secondary' : harvest.quality === 'premium' ? 'primary' : 'secondary'} me-2">
                                    ${getHarvestQuality(harvest.quality) || 'Chưa đánh giá'}
                                  </span>
                                  ${harvest.quantity} ${harvest.unit} • ${getHarvestProductType(harvest.product_type) || 'Sản phẩm'}
                                </div>
                              </div>
                              <span class="badge bg-light text-dark">${harvest.harvest_date}</span>
                            </div>
                          </div>
                        `).join('')}
                      </div>
                    ` : '<p class="text-muted small">Chưa có sản phẩm gần đây</p>'}
                  </div>
                </div>
              </div>
            </div>
          ` : `
            <div class="text-center py-4">
              <i class="fas fa-paw fa-3x text-muted mb-3 opacity-50"></i>
              <p class="text-muted">Không có vật nuôi nào đang nuôi</p>
            </div>
          `}
        </div>
      </div>
    `;

    progressContainer.innerHTML = html;
  }

  function renderProgressTimelineMixed(crops, animals, harvests) {
    const html = `
      <div class="card h-100">
        <div class="card-header">
          <h5 class="mb-0"><i class="fas fa-chart-line me-2"></i>Tổng quan tiến độ</h5>
        </div>
        <div class="card-body">
          <div class="row">
            <!-- Cột bên trái: Mục cây trồng và Mục vật nuôi -->
            <div class="col-12 col-md-6 mb-4">
              <div class="h-100" style="max-height: 400px; overflow-y: auto;">
                <!-- Mục cây trồng -->
                <h6><i class="fas fa-seedling me-2"></i>Mục cây trồng</h6>
                ${crops?.data?.filter(c => c.status === 'growing').length > 0 ? `
                  <div class="mt-3">
                    <h4 class="text-success">${crops.data.filter(c => c.status === 'growing').length}</h4>
                    <p class="text-muted small">Mục cây đang phát triển</p>
                  </div>
                ` : '<p class="text-muted small">Không có cây trồng đang phát triển</p>'}

                <!-- Mục vật nuôi -->
                <h6 class="mt-4"><i class="fas fa-paw me-2"></i>Mục vật nuôi</h6>
                ${animals?.data?.filter(a => ['healthy', 'active'].includes(a.status)).length > 0 ? `
                  <div class="mt-3">
                    <h4 class="text-primary">${animals.data.filter(a => ['healthy', 'active'].includes(a.status)).length}</h4>
                    <p class="text-muted small">Mục vật nuôi khỏe mạnh</p>
                  </div>
                ` : '<p class="text-muted small">Không có vật nuôi khỏe mạnh</p>'}
              </div>
            </div>

            <!-- Cột bên phải: Hoạt động thu hoạch gần đây -->
            <div class="col-12 col-md-6 mb-4">
              <div class="h-100" style="max-height: 400px; overflow-y: auto;">
                <div class="border-top mt-3 pt-3">
                  <h6><i class="fas fa-history me-2"></i>Hoạt động thu hoạch gần đây</h6>
                  ${harvests?.data?.slice(0, 3).length > 0 ? `
                    <div class="list-group">
                      ${harvests.data.slice(0, 3).map(harvest => `
                        <div class="list-group-item border-0 py-2 px-0">
                          <div class="d-flex justify-content-between align-items-center">
                            <div>
                              <strong>${harvest.harvest_type === 'crop' ?
        (harvest.crop?.variety || 'Cây trồng') :
        (harvest.animal_type?.name + "-" + harvest?.breed?.name || 'Vật nuôi')}</strong>
                              <div class="small text-muted">
                                <span class="badge bg-${harvest.harvest_type === 'crop' ? 'success' : 'primary'} me-2">
                                  ${harvest.harvest_type === 'crop' ? '🌱' : '🐄'}
                                </span>
                                ${harvest.quantity} ${harvest.unit}
                              </div>
                            </div>
                            <span class="badge bg-light text-dark">${harvest.harvest_date}</span>
                          </div>
                        </div>
                      `).join('')}
                    </div>
                  ` : '<p class="text-muted small">Chưa có hoạt động gần đây</p>'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    progressContainer.innerHTML = html;
  }

  // ========== SPECIALIZED CONTENT BY FARM TYPE ==========

  function renderSpecializedForPlant(crops, cropStages, cropTypes) {
    // Phân tích các giai đoạn cây trồng
    const stageAnalysis = {};
    cropStages?.data?.forEach(stage => {
      if (!stage.completed) {
        const crop = crops?.data?.find(c => c.id === stage.crop_id);
        if (crop) {
          const cropName = crop.variety;
          if (!stageAnalysis[cropName]) {
            stageAnalysis[cropName] = [];
          }
          stageAnalysis[cropName].push({
            name: stage.name,
            start: stage.start_date,
            end: stage.end_date,
            completed: stage.completed
          });
        }
      }
    });

    // Phân tích loại cây trồng
    const typeAnalysis = {};
    crops?.data?.forEach(crop => {
      const typeName = crop.croptype?.name || 'Không xác định';
      typeAnalysis[typeName] = (typeAnalysis[typeName] || 0) + 1;
    });

    const html = `
      <div class="col-md-6 mb-4">
        <div class="card h-100">
          <div class="card-header">
            <h5 class="mb-0"><i class="fas fa-list-check me-2"></i>Giai đoạn cây trồng</h5>
          </div>
          <div class="card-body" style="max-height: 400px; overflow-y: auto;">
            ${Object.keys(stageAnalysis).length > 0 ? `
              <div class="list-group list-group-flush">
                ${Object.entries(stageAnalysis).slice(0, 5).map(([cropName, stages]) => `
                  <div class="list-group-item border-0 px-0 py-2">
                    <h6 class="mb-1">${cropName}</h6>
                    ${stages.slice(0, 2).map(stage => `
                      <div class="d-flex justify-content-between align-items-center small text-muted">
                        <span>${stage.name}</span>
                        <span class="badge bg-${stage.completed ? 'success' : 'warning'}">
                          ${stage.completed ? 'Đã hoàn thành' : 'Đang thực hiện'}
                        </span>
                      </div>
                    `).join('')}
                  </div>
                `).join('')}
              </div>
            ` : '<p class="text-muted small">Không có giai đoạn nào đang thực hiện</p>'}
          </div>
        </div>
      </div>
      
      <div class="col-md-6 mb-4">
        <div class="card h-100">
          <div class="card-header">
            <h5 class="mb-0"><i class="fas fa-chart-pie me-2"></i>Phân loại cây trồng</h5>
          </div>
          <div class="card-body" style="max-height: 400px; overflow-y: auto;">
            ${Object.keys(typeAnalysis).length > 0 ? `
              <div class="mt-3">
                ${Object.entries(typeAnalysis).map(([typeName, count]) => `
                  <div class="mb-2">
                    <div class="d-flex justify-content-between mb-1">
                      <span>${typeName}</span>
                      <span class="badge bg-info">${count}</span>
                    </div>
                    <div class="progress" style="height: 20px; background-color: transparent;">
                      <div class="progress-bar bg-success" style="width: ${(count / Object.values(typeAnalysis).reduce((a, b) => a + b, 0)) * 100}%"></div>
                    </div>
                  </div>
                `).join('')}
              </div>
            ` : '<p class="text-muted small">Chưa có dữ liệu phân loại</p>'}
          </div>
        </div>
      </div>
    `;

    specializedContainer.innerHTML = html;
  }

  function renderSpecializedForLivestock(animals, animalTypes) {
    // Phân tích theo giống
    const breedAnalysis = {};
    animals?.data?.forEach(animal => {
      const breed = animal.breed?.name || 'Không xác định';
      if (!breedAnalysis[breed]) {
        breedAnalysis[breed] = {
          total: 0,
          male: 0,
          female: 0,
          healthy: 0,
          sick: 0
        };
      }
      breedAnalysis[breed].total++;

      if (animal.gender === 'male') breedAnalysis[breed].male++;
      if (animal.gender === 'female') breedAnalysis[breed].female++;
      if (animal.status === 'healthy') breedAnalysis[breed].healthy++;
      if (animal.status === 'sick') breedAnalysis[breed].sick++;
    });

    // Phân tích theo loại
    const typeAnalysis = {};
    animals?.data?.forEach(animal => {
      const typeName = animal.animal_type?.name || 'Không xác định';
      typeAnalysis[typeName] = (typeAnalysis[typeName] || 0) + 1;
    });

    const html = `
      <div class="col-md-6 mb-4">
        <div class="card h-100">
          <div class="card-header">
            <h5 class="mb-0"><i class="fas fa-dna me-2"></i>Phân tích giống</h5>
          </div>
          <div class="card-body" style="max-height: 400px; overflow-y: auto;">
            ${Object.keys(breedAnalysis).length > 0 ? `
              <div class="table-responsive">
                <table class="table table-sm">
                  <thead>
                    <tr>
                      <th>Giống</th>
                      <th>Tổng</th>
                      <th>Đực/Cái</th>
                      <th>Khỏe</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${Object.entries(breedAnalysis).slice(0, 5).map(([breed, data]) => `
                      <tr>
                        <td>${breed}</td>
                        <td><span class="badge bg-primary">${data.total}</span></td>
                        <td><small>${data.male}/${data.female}</small></td>
                        <td>
                          <span class="badge bg-${data.healthy > 0 ? 'success' : 'warning'}">
                            ${Math.round((data.healthy / data.total) * 100)}%
                          </span>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            ` : '<p class="text-muted small">Chưa có dữ liệu giống</p>'}
          </div>
        </div>
      </div>
      
      <div class="col-md-6 mb-4">
        <div class="card h-100">
          <div class="card-header">
            <h5 class="mb-0"><i class="fas fa-tags me-2"></i>Phân loại vật nuôi</h5>
          </div>
          <div class="card-body" style="max-height: 400px; overflow-y: auto;" >
            ${Object.keys(typeAnalysis).length > 0 ? `
              <div class="mt-3">
                ${Object.entries(typeAnalysis).map(([typeName, count]) => `
                  <div class="mb-2">
                    <div class="d-flex justify-content-between align-items-center">
                      <div>
                        <span>${typeName}</span>
                        <small class="text-muted ms-2">${count} con</small>
                      </div>
                      <div class="progress" style="width:100px; height: 20px; background-color: transparent;">
                        <div class="progress-bar bg-primary" style="width: ${(count / Object.values(typeAnalysis).reduce((a, b) => a + b, 0)) * 100}%"></div>
                      </div>
                    </div>
                  </div>
                `).join('')}
              </div>
            ` : '<p class="text-muted small">Chưa có dữ liệu phân loại</p>'}
          </div>
        </div>
      </div>
    `;

    specializedContainer.innerHTML = html;
  }

  function renderSpecializedMixed(crops, animals, cropStages) {
    const totalCrops = crops?.data?.length || 0;
    const totalAnimals = animals?.data?.length || 0;
    const activeCropStages = cropStages?.data?.filter(s => !s.completed).length || 0;

    const html = `
      <div class="col-md-6 mb-4">
        <div class="card h-100">
          <div class="card-header">
            <h5 class="mb-0"><i class="fas fa-balance-scale me-2"></i>Cân đối sản xuất</h5>
          </div>
          <div class="card-body">
            <div class="text-center py-3">
              <div class="row">
                <div class="col-6">
                  <div class="p-3 bg-success bg-opacity-10 rounded">
                    <h3 class="text-success mb-0">${totalCrops}</h3>
                    <small class="text-muted">Mục cây trồng</small>
                  </div>
                </div>
                <div class="col-6">
                  <div class="p-3 bg-primary bg-opacity-10 rounded">
                    <h3 class="text-primary mb-0">${totalAnimals}</h3>
                    <small class="text-muted">Mục vật nuôi</small>
                  </div>
                </div>
              </div>
              
              <div class="mt-4">
                <div class="d-flex justify-content-between mb-1">
                  <span>Tỷ lệ mục cây trồng</span>
                  <span>${totalCrops + totalAnimals > 0 ? Math.round((totalCrops / (totalCrops + totalAnimals)) * 100) : 0}%</span>
                </div>
                <div class="progress" style="height: 20px; background-color: transparent;">
                  <div class="progress-bar bg-success" style="width: ${totalCrops + totalAnimals > 0 ? (totalCrops / (totalCrops + totalAnimals)) * 100 : 0}%"></div>
                  <div class="progress-bar bg-primary" style="width: ${totalCrops + totalAnimals > 0 ? (totalAnimals / (totalCrops + totalAnimals)) * 100 : 0}%"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-md-6 mb-4">
        <div class="card h-100">
          <div class="card-header">
            <h5 class="mb-0"><i class="fas fa-tasks me-2"></i>Hoạt động đang thực hiện</h5>
          </div>
          <div class="card-body">
            <div class="text-center py-3">
              <div class="row">
                <div class="col-6">
                  <div class="p-3 bg-info bg-opacity-10 rounded">
                    <h3 class="text-info mb-0">${activeCropStages}</h3>
                    <small class="text-muted">Mục giai đoạn cây trồng</small>
                  </div>
                </div>
                <div class="col-6">
                  <div class="p-3 bg-warning bg-opacity-10 rounded">
                    <h3 class="text-warning mb-0">${totalAnimals > 0 ? Math.round((animals.data.filter(a => a.status === 'healthy').length / totalAnimals) * 100) : 0}%</h3>
                    <small class="text-muted">Mục vật nuôi khỏe</small>
                  </div>
                </div>
              </div>
              
              <div class="mt-4">
                <p class="text-muted small">
                  <i class="fas fa-info-circle me-1"></i>
                  Trang trại đang cân bằng giữa trồng trọt và chăn nuôi
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    specializedContainer.innerHTML = html;
  }

  // ========== CONTINUATION OF OTHER FUNCTIONS ==========

  function renderMainFocusArea(farm, crops, animals, harvests, cropTypes, animalTypes) {
    const farmType = farm.farm_type || 'mixed';
    // Phân tích dữ liệu
    const cropAnalysis = {
      total: crops?.data?.length || 0,
      growing: crops?.data?.filter(c => c.status === 'growing').length || 0,
      totalArea: crops?.data?.reduce((sum, crop) => sum + (crop.area || 0), 0) || 0,
      avgYield: harvests?.data?.filter(h => h.harvest_type === 'crop')?.reduce((sum, h) => sum + (h.quantity || 0), 0) || 0,
      mostCommonCropType: (() => {
        const cropTypes = crops?.data?.map(c => c.croptype?.name);
        if (!cropTypes || cropTypes.length === 0) return null;

        // Đếm số lần mỗi crop_type xuất hiện
        const typeCount = cropTypes.reduce((acc, type) => {
          acc[type] = (acc[type] || 0) + 1;
          return acc;
        }, {});

        // Tìm loại crop_type xuất hiện nhiều nhất
        const mostCommon = Object.entries(typeCount).reduce((max, [type, count]) => {
          return count > max.count ? { type, count } : max;
        }, { type: null, count: 0 });

        return mostCommon.type;
      })()
    };

    const animalAnalysis = {
      total: animals?.data?.length || 0,
      healthy: animals?.data?.filter(a => a.status === 'healthy').length || 0,
      male: animals?.data?.filter(a => a.gender === 'male').length || 0,
      female: animals?.data?.filter(a => a.gender === 'female').length || 0,
      avgProducts: harvests?.data?.filter(h => h.harvest_type === 'livestock')?.reduce((sum, h) => sum + (h.quantity || 0), 0) || 0,
      mostCommonAnimalType: (() => {
        // Lấy danh sách các animal_type từ dữ liệu động vật
        const animalTypes = animals?.data?.map(a => a.animal_type.name);
        if (!animalTypes || animalTypes.length === 0) return null;

        // Đếm số lần mỗi animal_type xuất hiện
        const typeCount = animalTypes.reduce((acc, type) => {
          acc[type] = (acc[type] || 0) + 1;
          return acc;
        }, {});

        // Tìm loại animal_type xuất hiện nhiều nhất
        const mostCommon = Object.entries(typeCount).reduce((max, [type, count]) => {
          return count > max.count ? { type, count } : max;
        }, { type: null, count: 0 });

        // Trả về tên animal_type phổ biến nhất
        return mostCommon.type;
      })()
    };

    let focusContent = '';

    if (farmType === 'plant') {
      const growingPercentage = cropAnalysis.total > 0 ? Math.round((cropAnalysis.growing / cropAnalysis.total) * 100) : 0;

      focusContent = `
        <div class="text-center mb-4">
          <i class="fas fa-seedling fa-4x text-success mb-3"></i>
          <h4>Trang trại trồng trọt</h4>
          <p class="text-muted">Chuyên canh cây trồng hữu cơ</p>
        </div>
        
        <div class="row">
          <div class="col-6">
            <div class="p-3 bg-light rounded text-center mb-3">
              <h3 class="text-success mb-0">${cropAnalysis.total}</h3>
              <small class="text-muted">Tổng mục cây trồng</small>
            </div>
          </div>
          <div class="col-6">
            <div class="p-3 bg-light rounded text-center mb-3">
              <h3 class="text-primary mb-0">${cropAnalysis.totalArea.toFixed(1)}</h3>
              <small class="text-muted">Diện tích (ha)</small>
            </div>
          </div>
        </div>

        <div class="raw">
          <div class="p-3 bg-light rounded text-center mb-3">
            <h3 class="text-primary mb-0">${cropAnalysis.mostCommonCropType}</h3>
            <small class="text-muted">Mục cây trồng phổ biến</small>
          </div>
        </div>
        
        <div class="mt-3">
          <div class="d-flex justify-content-between mb-1">
            <span>Đang phát triển</span>
            <span>${growingPercentage}%</span>
          </div>
          <div class="progress" style="height: 20px; background-color: transparent;">
            <div class="progress-bar bg-success" style="width: ${growingPercentage}%;"></div>
          </div>
        </div>
      `;
    } else if (farmType === 'livestock') {
      const healthyPercentage = animalAnalysis.total > 0 ? Math.round((animalAnalysis.healthy / animalAnalysis.total) * 100) : 0;
      focusContent = `
        <div class="text-center mb-4">
          <i class="fas fa-paw fa-4x text-primary mb-3"></i>
          <h4>Trang trại chăn nuôi</h4>
          <p class="text-muted">Chuyên nuôi thả tự nhiên</p>
        </div>
        
        <div class="row">
          <div class="col-6">
            <div class="p-3 bg-light rounded text-center mb-3">
              <h3 class="text-primary mb-0">${animalAnalysis.total}</h3>
              <small class="text-muted">Tổng mục vật nuôi</small>
            </div>
          </div>
          <div class="col-6">
            <div class="p-3 bg-light rounded text-center mb-3">
              <h3 class="text-success mb-0">${healthyPercentage}%</h3>
              <small class="text-muted">Khỏe mạnh</small>
            </div>
          </div>
        </div>

        <div class="raw">
          <div class="p-3 bg-light rounded text-center mb-3">
            <h3 class="text-primary mb-0">${animalAnalysis.mostCommonAnimalType}</h3>
            <small class="text-muted">Mục vật nuôi phổ biến</small>
          </div>
        </div>
        
        <div class="mt-3">
          <div class="d-flex justify-content-between mb-1">
            <span>Tỷ lệ đực/cái</span>
            <span>${animalAnalysis.male}/${animalAnalysis.female}</span>
          </div>
          <div class="progress" style="height: 20px; background-color: transparent;">
            <div class="progress-bar bg-info" style="width: ${animalAnalysis.total > 0 ? (animalAnalysis.male / animalAnalysis.total) * 100 : 0}%"></div>
            <div class="progress-bar bg-warning" style="width: ${animalAnalysis.total > 0 ? (animalAnalysis.female / animalAnalysis.total) * 100 : 0}%"></div>
          </div>
        </div>
      `;
    } else {
      focusContent = `
        <div class="text-center mb-4">
          <i class="fas fa-tractor fa-4x text-warning mb-3"></i>
          <h4>Trang trại hỗn hợp</h4>
          <p class="text-muted">Kết hợp trồng trọt và chăn nuôi</p>
        </div>
        
        <div class="row">
          <div class="col-4">
            <div class="p-3 bg-light rounded text-center mb-3">
              <h3 class="text-success mb-0">${cropAnalysis.total}</h3>
              <small class="text-muted">Mục cây trồng</small>
            </div>
          </div>
          <div class="col-4">
            <div class="p-3 bg-light rounded text-center mb-3">
              <h3 class="text-primary mb-0">${animalAnalysis.total}</h3>
              <small class="text-muted">Mục vật nuôi</small>
            </div>
          </div>
          <div class="col-4">
            <div class="p-3 bg-light rounded text-center mb-3">
              <h3 class="text-info mb-0">${farm.members?.length || 0}</h3>
              <small class="text-muted">Nhân sự</small>
            </div>
          </div>
        </div>

        <div class="raw">
          <div class="p-3 bg-light rounded text-center mb-3">
            <h3 class="text-primary mb-0">${cropAnalysis.mostCommonCropType}</h3>
            <small class="text-muted">Mục cây trồng phổ biến</small>
          </div>
        </div>

        <div class="raw">
          <div class="p-3 bg-light rounded text-center mb-3">
            <h3 class="text-primary mb-0">${animalAnalysis.mostCommonAnimalType}</h3>
            <small class="text-muted">Mục vật nuôi phổ biến</small>
          </div>
        </div>
        
        <div class="mt-3">
          <div class="d-flex justify-content-between mb-1">
            <span>Cân bằng sản xuất</span>
            <span>${cropAnalysis.total + animalAnalysis.total > 0 ?
          Math.round((cropAnalysis.total / (cropAnalysis.total + animalAnalysis.total)) * 100) : 0}% cây / 
              ${cropAnalysis.total + animalAnalysis.total > 0 ?
          Math.round((animalAnalysis.total / (cropAnalysis.total + animalAnalysis.total)) * 100) : 0}% vật</span>
          </div>
          <div class="progress" style="height: 20px; background-color: transparent;">
            <div class="progress-bar bg-success" style="width: ${cropAnalysis.total + animalAnalysis.total > 0 ?
          (cropAnalysis.total / (cropAnalysis.total + animalAnalysis.total)) * 100 : 0}%"></div>
            <div class="progress-bar bg-primary" style="width: ${cropAnalysis.total + animalAnalysis.total > 0 ?
          (animalAnalysis.total / (cropAnalysis.total + animalAnalysis.total)) * 100 : 0}%"></div>
          </div>
        </div>
      `;
    }

    const html = `
      <div class="card h-100">
        <div class="card-header">
          <h5 class="mb-0"><i class="fas fa-bullseye me-2"></i>Đối tượng chính</h5>
        </div>
        <div class="card-body">
          ${focusContent}
          
          <div class="border-top mt-4 pt-3">
            <small class="text-muted">
              <i class="fas fa-info-circle me-1"></i>
              <strong>${farm.name}</strong> • ${farm.location}<br>
              Loại hình: <span class="badge bg-${farmType === 'plant' ? 'success' : farmType === 'livestock' ? 'primary' : 'warning'}">
                ${getFarmTypeText(farmType)}
              </span>
            </small>
          </div>
        </div>
      </div>
    `;

    mainFocusContainer.innerHTML = html;
  }

  function renderInventoryResources(inventoryItems, transactions) {
    // Phân loại tồn kho theo loại farm
    let itemCategories = {};
    let lowStockItems = [];
    let stockItems = [];
    let totalItems = 0;
    const UNIT = {
      kg: "Kilogram",
      g: "Gram",
      l: "Lít",
      ml: "Mililit",
      unit: "Cái"
    };

    inventoryItems?.data?.forEach(item => {
      const category = item.category?.name || 'Khác';
      itemCategories[category] = (itemCategories[category] || 0) + 1;
      totalItems += item.current_stock;
      stockItems.push({
        itemName: item.name,
        stock: item.current_stock,
        unit: item.unit
      });

      if (item.current_stock <= item.min_stock_level) {
        lowStockItems.push(item);
      }
    });

    // Giao dịch gần đây
    const recentTransactions = transactions?.data?.slice(0, 5) || [];

    const html = `
      <div class="card h-100">
        <div class="card-header d-flex justify-content-between align-items-center">
          <h5 class="mb-0"><i class="fas fa-boxes me-2"></i>Tài nguyên & Tồn kho</h5>
          ${lowStockItems.length > 0 ? `
            <span class="badge bg-danger">${lowStockItems.length} sắp hết</span>
          ` : ''}
        </div>
        <div class="card-body">
          <div class="row mb-4">
            <div class="col-md-6" style="max-height: 150px; overflow-y: auto;">
              <h6><i class="fas fa-tags me-2"></i>Phân loại chính</h6>
              ${Object.keys(itemCategories).length > 0 ? `
                <div class="list-group list-group-flush">
                  ${Object.entries(itemCategories).slice(0, 5).map(([category, count]) => `
                    <div class="list-group-item d-flex justify-content-between align-items-center border-0 py-2 px-0">
                      <span>${category}</span>
                      <span class="badge bg-secondary rounded-pill">${count} Mục</span>
                    </div>
                  `).join('')}
                </div>
              ` : '<p class="text-muted small">Chưa có phân loại phù hợp</p>'}
            </div>
            <div class="col-md-6" style="max-height: 150px; overflow-y: auto;">
              <div class="p-3 bg-light rounded mb-3">
                <div class="d-flex align-items-center">
                  <i class="fas fa-cube fa-2x text-primary me-3"></i>
                  <div>
                    ${stockItems.map(stockItem => `
                      <div class="mb-1">${stockItem.itemName}: Còn ${stockItem.stock} ${UNIT[stockItem.unit]}</div>
                    `).join('')}
                  </div>
                </div>
              </div>
              
              ${lowStockItems.length > 0 ? `
                <div class="alert alert-warning p-3">
                  <h6><i class="fas fa-exclamation-triangle me-2"></i>Hàng sắp hết</h6>
                  <div class="small">
                    ${lowStockItems.slice(0, 3).map(item => `
                      <div class="mb-1">${item.name}: Còn ${item.current_stock} ${item.unit}</div>
                    `).join('')}
                  </div>
                </div>
              ` : ''}
            </div>
          </div>
          
          <h6><i class="fas fa-exchange-alt me-2"></i>Giao dịch gần đây</h6>
          ${recentTransactions.length > 0 ? `
            <div class="table-responsive" style="max-height: 250px; overflow-y: auto;">
              <table class="table table-sm table-borderless">
                <thead>
                  <tr class="text-muted">
                    <th>Mặt hàng</th>
                    <th>Loại</th>
                    <th class="text-end">Số lượng</th>
                  </tr>
                </thead>
                <tbody>
                  ${recentTransactions.map(trans => `
                    <tr>
                      <td>
                        <div class="d-flex align-items-center">
                          <i class="fas fa-${trans.transaction_type === 'purchase' ? 'arrow-down text-success' : 'arrow-up text-danger'} me-2"></i>
                          <span>${trans.item?.name || 'N/A'}</span>
                        </div>
                      </td>
                      <td>
                        <span class="badge bg-light text-dark">
                          ${trans.transaction_type === 'purchase' ? 'Nhập kho' : 'Xuất kho'}
                        </span>
                      </td>
                      <td class="text-end">
                        <strong class="${trans.transaction_type === 'purchase' ? 'text-success' : 'text-danger'}">
                          ${trans.quantity} ${trans.item?.unit || ''}
                        </strong>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : `
            <div class="text-center py-3">
              <p class="text-muted small">Không có giao dịch gần đây</p>
            </div>
          `}
        </div>
      </div>
    `;

    inventoryContainer.innerHTML = html;
  }

  function renderCharts(crops, animals, harvests, farm) {
    // Chuẩn bị dữ liệu cho biểu đồ theo loại farm
    let chartData = {};

    if (currentFarmType === 'plant') {
      chartData = getPlantChartData(crops, harvests);
    } else if (currentFarmType === 'livestock') {
      chartData = getLivestockChartData(animals, harvests);
    } else {
      chartData = getMixedChartData(crops, animals, harvests);
    }

    const html = `
      <div class="card">
        <div class="card-header">
          <h5 class="mb-0"><i class="fas fa-chart-pie me-2"></i>Biểu đồ phân tích</h5>
        </div>
        <div class="card-body">
          <div class="row">
            ${chartData.charts.map((chart, index) => `
              <div class="${chart.colClass || 'col-lg-6'} mb-4">
                <h6 class="text-center mb-3">${chart.title}</h6>
                <div style="height: ${chart.height || '250px'};">
                  <canvas id="chart-${index}"></canvas>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    chartsContainer.innerHTML = html;

    // Tạo biểu đồ sau khi DOM được render
    setTimeout(() => {
      chartData.charts.forEach((chart, index) => {
        createChart(`chart-${index}`, chart);
      });
    }, 100);
  }

  function getPlantChartData(crops, harvests) {
    const STATUS_MAP = {
      planned: 'Dự kiến trồng', prepared: 'Chuẩn bị đất/giống', seedling: 'Cây giống',
      growing: 'Đang phát triển', flowering: 'Ra hoa', fruiting: 'Ra quả', harvested: 'Đã thu hoạch',
      failed: 'Thất bại', diseased: 'Bị bệnh', pest: 'Sâu hại', nutrient_deficiency: 'Thiếu dinh dưỡng',
      water_stress: 'Thiếu/Nhiều nước', fertilized: 'Đã bón phân', pruned: 'Đã tỉa cành',
      transplanted: 'Đã cấy/trồng lại', dormant: 'Ngủ nghỉ (ngoài vụ)', removed: 'Đã loại bỏ', delete: 'Đánh dấu xóa'
    };

    const PRODUCT_TYPES = {
      other: 'Khác', fruit: 'Hoa quả', vegetable: 'Rau củ', grain: 'Ngũ cốc', herb: 'Thảo mộc', wood: 'Gỗ',
      fiber: 'Sợi', oil: 'Dầu', spice: 'Gia vị', flower: 'Hoa', fungus: 'Nấm'
    };

    const colorPalette = [
      '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF',
      '#FF9F40', '#FFCD56', '#4BC3F5', '#66FF73', '#FF7575', '#009688'
    ];

    // 1. Dữ liệu trạng thái cây trồng
    const allStatusData = Object.keys(STATUS_MAP).reduce((acc, status) => {
      const count = crops?.data?.filter(c => c.status === status).length || 0;
      if (count > 0) acc[STATUS_MAP[status]] = count;
      return acc;
    }, {});

    const statusGroups = {
      'Đang phát triển': ['Cây giống', 'Đang phát triển', 'Ra hoa', 'Ra quả'],
      'Đã thu hoạch': ['Đã thu hoạch'], 'Kế hoạch': ['Dự kiến trồng', 'Chuẩn bị đất/giống'],
      'Bệnh/Sâu': ['Bị bệnh', 'Sâu hại'], 'Chăm sóc': ['Đã bón phân', 'Đã tỉa cành', 'Đã cấy/trồng lại'],
      'Vấn đề': ['Thiếu dinh dưỡng', 'Thiếu/Nhiều nước', 'Thất bại'],
      'Khác': ['Ngủ nghỉ (ngoài vụ)', 'Đã loại bỏ', 'Đánh dấu xóa']
    };

    const filteredStatusGroups = Object.fromEntries(
      Object.entries(statusGroups).map(([key, statuses]) => [
        key, statuses.reduce((sum, status) => sum + (allStatusData[status] || 0), 0)
      ]).filter(([_, count]) => count > 0)
    );

    // 2. Dữ liệu thu hoạch theo tháng
    const cropHarvests = harvests?.data?.filter(h => h.harvest_type === 'crop') || [];
    const monthlyCropHarvest = {}, monthlyHarvestByCropType = {}, monthlyHarvestByProductType = {};
    const harvestMonths = new Set();

    cropHarvests.forEach(harvest => {
      const quantity = Number(harvest.quantity) || 0;
      if (quantity <= 0) return;

      const cropType = harvest.crop_type?.name || 'Không xác định';
      const productTypeName = PRODUCT_TYPES[harvest.product_type] || PRODUCT_TYPES.other;

      // Tính tổng sản lượng theo tháng
      if (harvest.harvest_date) {
        const [day, month, year] = harvest.harvest_date.split('/');
        const monthKey = `${month.padStart(2, '0')}/${year}`;
        const date = new Date(`${year}-${month}-${day}`);
        if (!isNaN(date)) {
          harvestMonths.add(monthKey);
          monthlyCropHarvest[monthKey] = (monthlyCropHarvest[monthKey] || 0) + quantity;
          if (!monthlyHarvestByCropType[monthKey]) {
            monthlyHarvestByCropType[monthKey] = {};
          }
          monthlyHarvestByCropType[monthKey][cropType] = (monthlyHarvestByCropType[monthKey][cropType] || 0) + quantity;
          if (!monthlyHarvestByProductType[monthKey]) {
            monthlyHarvestByProductType[monthKey] = {};
          }
          monthlyHarvestByProductType[monthKey][productTypeName] = (monthlyHarvestByProductType[monthKey][productTypeName] || 0) + quantity;
        }
      }
    });

    const sortedMonths = Array.from(harvestMonths).sort((a, b) => new Date(a.split('/').reverse().join('-')) - new Date(b.split('/').reverse().join('-'))).slice(-6);

    // Dữ liệu thu hoạch tháng
    const monthlyHarvestData = sortedMonths.map(month => monthlyCropHarvest[month] || 0);

    // Tìm top loại cây
    const topCropsForMonthly = Object.entries(monthlyHarvestByCropType).flatMap(([month, crops]) =>
      Object.entries(crops).map(([crop, quantity]) => ({ crop, quantity }))
    ).reduce((acc, { crop, quantity }) => {
      acc[crop] = (acc[crop] || 0) + quantity;
      return acc;
    }, {});

    const topCrops = Object.entries(topCropsForMonthly).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const topCropsObj = Object.fromEntries(topCrops);

    const cropTypeMonthlyDatasets = topCrops.map((crop, index) => ({
      label: crop[0], data: sortedMonths.map(month => monthlyHarvestByCropType[month]?.[crop[0]] || 0),
      borderColor: ['#28a745', '#20c997', '#17a2b8'][index], backgroundColor: ['#28a745', '#20c997', '#17a2b8'][index] + '20', tension: 0.4, fill: false
    }));

    const totalCropHarvest = cropHarvests.reduce((total, harvest) => total + (Number(harvest.quantity) || 0), 0);
    const uniqueCropTypes = new Set(cropHarvests.map(h => h.crop_type?.name).filter(Boolean)).size;

    // 3. Summary
    const peakMonth = sortedMonths[sortedMonths.length - 1];
    const peakMonthHarvest = peakMonth ? monthlyCropHarvest[peakMonth] || 0 : 0;

    //======================
    // Tính tổng sản lượng cho từng loại sản phẩm
    const productHarvests = harvests.data.reduce((acc, harvest) => {
      const product = harvest.product_type; // Loại sản phẩm (meat, milk, fruit, ...)
      const quantity = harvest.quantity;   // Sản lượng thu hoạch

      // Cộng dồn sản lượng cho mỗi loại sản phẩm
      acc[product] = (acc[product] || 0) + quantity;
      return acc;
    }, {});
    const productKeys = Object.keys(PRODUCT_TYPES).filter(
      key => productHarvests[key] !== undefined
    );
    const labels = productKeys.map(key => PRODUCT_TYPES[key]);
    const data = productKeys.map(key => productHarvests[key]);
    const colors = productKeys.map((key, i) => colorPalette[i]);
    // ====================

    return {
      summary: {
        totalHarvest: totalCropHarvest,
        totalCrops: crops?.data?.length || 0,
        uniqueTypes: uniqueCropTypes,
        growingCrops: crops?.data?.filter(c => ['growing', 'flowering', 'fruiting'].includes(c.status)).length || 0,
        monthlyTrend: monthlyHarvestData.length > 0 && monthlyHarvestData[monthlyHarvestData.length - 1] > monthlyHarvestData[0] ? 'tăng' : 'giảm',
        peakMonth, peakMonthHarvest
      },
      charts: [
        {
          title: '📊 Trạng thái cây trồng', type: 'doughnut', colClass: 'col-lg-4', height: '280px',
          data: { labels: Object.keys(filteredStatusGroups), datasets: [{ data: Object.values(filteredStatusGroups), backgroundColor: ['#28a745', '#ffc107', '#17a2b8', '#dc3545', '#6c757d', '#6610f2', '#e83e8c'] }] },
          options: { plugins: { legend: { position: 'right', labels: { boxWidth: 10, font: { size: 12 } } } } }
        },
        {
          title: '🥇 Top 5 loại cây năng suất cao', type: 'bar', colClass: 'col-lg-4', height: '280px',
          data: { labels: Object.keys(topCropsObj), datasets: [{ label: 'Sản lượng', data: Object.values(topCropsObj), backgroundColor: ['#28a745', '#20c997', '#17a2b8', '#0dcaf0', '#6f42c1'] }] },
          options: { indexAxis: 'y', scales: { x: { beginAtZero: true, title: { display: true, text: 'Sản lượng' } } }, plugins: { legend: { display: false } } }
        },
        {
          title: '📦 Thu hoạch theo loại sản phẩm', type: 'pie', colClass: 'col-lg-4', height: '280px',
          data: {
            labels: labels,
            datasets: [{
              data: data,
              backgroundColor: colors
            }]
          }, options: { plugins: { legend: { position: 'right', labels: { boxWidth: 10, font: { size: 12 } } } } }
        },
        {
          title: '📈 Thu hoạch cây trồng theo tháng', type: 'line', colClass: 'col-lg-6', height: '300px',
          data: {
            labels: sortedMonths,
            datasets: [
              { label: 'Tổng thu hoạch', data: monthlyHarvestData, borderColor: '#28a745', backgroundColor: 'rgba(40, 167, 69, 0.1)', tension: 0.4, fill: true },
              ...cropTypeMonthlyDatasets
            ]
          },
          options: { scales: { y: { beginAtZero: true, title: { display: true, text: 'Sản lượng' } } }, plugins: { legend: { position: 'top', labels: { font: { size: 12 } } } } }
        }
      ]
    };
  }

  function getLivestockChartData(animals, harvests) {
    const STATUS_MAP = {
      healthy: { label: 'Khỏe mạnh', color: '#28a745' }, sick: { label: 'Bệnh', color: '#dc3545' },
      active: { label: 'Đang nuôi', color: '#007bff' }, sold: { label: 'Đã bán', color: '#ffc107' },
      deceased: { label: 'Đã chết', color: '#6c757d' }, retired: { label: 'Đã nghỉ nuôi', color: '#6610f2' },
      pregnant: { label: 'Mang thai', color: '#e83e8c' }, newborn: { label: 'Mới sinh', color: '#17a2b8' },
      other: { label: 'Khác', color: '#adb5bd' }
    };

    const LIVESTOCK_PRODUCT_TYPES = {
      meat: { label: 'Thịt', color: '#FF6384' }, milk: { label: 'Sữa', color: '#36A2EB' },
      egg: { label: 'Trứng', color: '#FFCE56' }, wool: { label: 'Lông', color: '#4BC0C0' },
      honey: { label: 'Mật ong', color: '#9966FF' }, manure: { label: 'Phân bón', color: '#8B4513' },
      bone: { label: 'Xương', color: '#D3D3D3' }, skin: { label: 'Da', color: '#A0522D' },
      horn: { label: 'Sừng', color: '#F5DEB3' }, feather: { label: 'Lông vũ', color: '#FFD700' },
      blood: { label: 'Máu', color: '#8B0000' }, organ: { label: 'Nội tạng', color: '#FF69B4' },
      other: { label: 'Khác', color: '#6c757d' }
    };

    // 1. Biểu đồ trạng thái vật nuôi
    const statusData = Object.entries(STATUS_MAP).reduce((acc, [status, { label, color }]) => {
      const count = animals?.data?.filter(a => a.status === status).length || 0;
      if (count > 0) acc[label] = { count, color };
      return acc;
    }, {});

    // 2. Biểu đồ phân bố giới tính
    const genderCount = ['male', 'female', 'unknown'].reduce((acc, gender) => {
      acc[gender] = animals?.data?.filter(a => a.gender === gender).length || 0;
      return acc;
    }, {});

    // 3. Biểu đồ theo loại vật nuôi
    const animalsByType = animals?.data?.reduce((acc, { animal_type }) => {
      const type = animal_type?.name || 'Không xác định';
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {});

    const topAnimalTypes = Object.entries(animalsByType)
      .sort((a, b) => b[1] - a[1]).slice(0, 5);

    // 4. Biểu đồ thu hoạch vật nuôi theo product_type
    const harvestByProductType = {};
    const monthlyLivestockHarvest = {};
    let totalLivestockHarvest = 0, uniqueProductTypes = new Set(), harvestMonths = new Set();

    harvests?.data?.filter(h => h.harvest_type === 'livestock').forEach(harvest => {
      const quantity = Number(harvest.quantity) || 0;
      totalLivestockHarvest += quantity;
      const productType = LIVESTOCK_PRODUCT_TYPES[harvest.product_type] || LIVESTOCK_PRODUCT_TYPES.other;
      harvestByProductType[productType.label] = (harvestByProductType[productType.label] || 0) + quantity;
      uniqueProductTypes.add(productType.label);

      if (harvest.harvest_date) {
        const [day, month, year] = harvest.harvest_date.split('/');
        const isoDate = `${year}-${month}-${day}`;
        const date = new Date(isoDate);
        if (!isNaN(date.getTime())) {
          const monthKey = `${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
          harvestMonths.add(monthKey);
          monthlyLivestockHarvest[monthKey] = (monthlyLivestockHarvest[monthKey] || 0) + quantity;
        }
      }
    });

    const sortedMonths = Object.keys(monthlyLivestockHarvest)
      .sort((a, b) => new Date(a.split('/').reverse().join('-')) - new Date(b.split('/').reverse().join('-')))
      .slice(-6);

    const monthlyHarvestData = sortedMonths.map(month => monthlyLivestockHarvest[month] || 0);
    const topProductTypes = Object.entries(harvestByProductType)
      .sort((a, b) => b[1] - a[1]).slice(0, 5);

    // Tính tổng số vật nuôi và số vật nuôi khỏe mạnh
    const totalAnimals = animals?.data?.length || 0;
    const healthyAnimals = animals?.data?.filter(a => ['healthy', 'active'].includes(a.status)).length || 0;

    // Màu sắc cho biểu đồ
    const statusColors = Object.values(statusData).map(item => item.color);
    const productTypeColors = topProductTypes.map(([name], index) => {
      const colorMap = {
        'Thịt': '#FF6384', 'Sữa': '#36A2EB', 'Trứng': '#FFCE56', 'Mật ong': '#9966FF',
        'Phân bón': '#8B4513', 'Khác': '#6c757d'
      };
      return colorMap[name] || ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'][index % 5];
    });

    return {
      summary: {
        totalAnimals, healthyAnimals, totalHarvest: totalLivestockHarvest,
        uniqueProductTypes: uniqueProductTypes.size, femaleAnimals: genderCount.female,
        pregnantAnimals: animals?.data?.filter(a => a.status === 'pregnant').length || 0
      },
      charts: [
        {
          title: '🐖 Trạng thái vật nuôi', type: 'doughnut', colClass: 'col-lg-4', height: '280px',
          data: { labels: Object.keys(statusData), datasets: [{ data: Object.values(statusData).map(item => item.count), backgroundColor: statusColors }] },
          options: { plugins: { legend: { position: 'right', labels: { boxWidth: 10, font: { size: 12 } } } } }
        },
        {
          title: '⚥ Phân bố giới tính', type: 'pie', colClass: 'col-lg-4', height: '280px',
          data: { labels: ['Đực', 'Cái', 'Không xác định'], datasets: [{ data: Object.values(genderCount), backgroundColor: ['#007bff', '#ff6b6b', '#6c757d'] }] },
          options: { plugins: { legend: { position: 'right', labels: { boxWidth: 10, font: { size: 12 } } } } }
        },
        {
          title: '🏆 Top 5 loại vật nuôi', type: 'bar', colClass: 'col-lg-4', height: '280px',
          data: { labels: topAnimalTypes.map(([type]) => type), datasets: [{ label: 'Số lượng', data: topAnimalTypes.map(([, count]) => count), backgroundColor: ['#28a745', '#20c997', '#17a2b8', '#0dcaf0', '#6f42c1'] }] },
          options: { indexAxis: 'y', scales: { x: { beginAtZero: true, title: { display: true, text: 'Số lượng' } } }, plugins: { legend: { display: false } } }
        },
        {
          title: '📈 Xu hướng thu hoạch vật nuôi', type: 'line', colClass: 'col-lg-6', height: '300px',
          data: {
            labels: sortedMonths.length > 0 ? sortedMonths : ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6'],
            datasets: [{ label: 'Sản lượng', data: monthlyHarvestData.length > 0 ? monthlyHarvestData : [25, 30, 22, 35, 28, 40], borderColor: '#007bff', backgroundColor: 'rgba(0, 123, 255, 0.1)', tension: 0.4, fill: true }]
          },
          options: { scales: { y: { beginAtZero: true, title: { display: true, text: 'Sản lượng' } } } }
        },
        {
          title: '📊 Thu hoạch theo loại sản phẩm', type: 'bar', colClass: 'col-lg-6', height: '300px',
          data: {
            labels: topProductTypes.length > 0 ? topProductTypes.map(([type]) => type) : ['Thịt', 'Sữa', 'Trứng', 'Mật ong', 'Phân bón'],
            datasets: [{ label: 'Sản lượng', data: topProductTypes.length > 0 ? topProductTypes.map(([, quantity]) => quantity) : [120, 85, 200, 30, 75], backgroundColor: productTypeColors }]
          },
          options: {
            scales: { y: { beginAtZero: true, title: { display: true, text: 'Sản lượng' } }, x: { ticks: { maxRotation: 45, minRotation: 45 } } },
            plugins: { legend: { display: false } }
          }
        }
      ]
    };
  }

  function getMixedChartData(crops, animals, harvests) {
    // Ánh xạ unit
    const UNIT_MAPPING = {
      kg: 'Kilogram',
      g: 'Gram',
      ton: 'Tấn',
      lít: 'Lít',
      ml: 'ml',
      con: 'Con',
      quả: 'Quả',
      trứng: 'Trứng',
      túi: 'Túi',
      hộp: 'Hộp',
      cái: 'Cái',
      bông: 'Bông',
    };

    // Ánh xạ product_type sang tên hiển thị
    const productTypeMapping = {
      meat: 'Thịt',
      milk: 'Sữa',
      egg: 'Trứng',
      wool: 'Lông',
      honey: 'Mật ong',
      manure: 'Phân bón',
      bone: 'Xương',
      skin: 'Da',
      horn: 'Sừng',
      feather: 'Lông vũ',
      blood: 'Máu',
      organ: 'Nội tạng',
      other: 'Khác',
      fruit: 'Hoa quả',
      vegetable: 'Rau củ',
      grain: 'Ngũ cốc',
      herb: 'Thảo mộc',
      wood: 'Gỗ',
      fiber: 'Sợi',
      oil: 'Dầu',
      spice: 'Gia vị',
      flower: 'Hoa',
      fungus: 'Nấm',
    };

    // Biểu đồ so sánh cây trồng và vật nuôi
    const comparisonData = {
      labels: ['Tổng số', 'Đang khỏe mạnh', 'Đã thu hoạch'],
      datasets: [
        {
          label: 'Cây trồng',
          data: [
            crops?.data?.length || 0,
            crops?.data?.filter(c => c.status === 'growing').length || 0,
            crops?.data?.filter(c => c.status === 'harvested').length || 0,
          ],
          backgroundColor: '#28a745',
        },
        {
          label: 'Vật nuôi',
          data: [
            animals?.data?.length || 0,
            animals?.data?.filter(a => ['healthy', 'active'].includes(a.status)).length || 0,
            animals?.data?.filter(a => a.status === 'sold').length || 0,
          ],
          backgroundColor: '#007bff',
        },
      ],
    };

    // Khai báo các nhóm đơn vị
    const weightUnits = ['kg', 'g', 'ton'];
    const volumeUnits = ['lít', 'ml'];
    const countUnits = ['con', 'quả', 'trứng', 'cái', 'bông'];
    const packageUnits = ['túi', 'hộp'];

    // Khởi tạo dữ liệu biểu đồ
    const monthlyHarvests = {};
    const monthlyProductDetails = {};
    const monthlyUnitDetails = {};

    // Đảm bảo harvests.data là mảng
    const harvestData = Array.isArray(harvests?.data) ? harvests.data : [];

    harvestData.forEach(harvest => {
      if (harvest.harvest_date && harvest.quantity && harvest.unit) {
        try {
          // Xử lý ngày tháng an toàn hơn
          const dateParts = harvest.harvest_date.split('/');
          if (dateParts.length === 3) {
            // Format: dd/mm/yyyy -> yyyy-mm-dd
            const isoDate = `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`;
            const date = new Date(isoDate);

            if (!isNaN(date.getTime())) {
              const month = date.getMonth() + 1;
              const year = date.getFullYear();
              const monthYearKey = `${month}/${year}`;
              const monthKey = `${month.toString().padStart(2, '0')}/${year}`;

              // Khởi tạo nếu chưa có
              if (!monthlyHarvests[monthYearKey]) {
                monthlyHarvests[monthYearKey] = {
                  weight: 0,    // Khối lượng (kg, g, tấn)
                  volume: 0,    // Thể tích (lít, ml)
                  count: 0,     // Số lượng (con, quả, trứng...)
                  package: 0    // Đóng gói (túi, hộp)
                };
              }

              if (!monthlyProductDetails[monthKey]) {
                monthlyProductDetails[monthKey] = {};
              }

              if (!monthlyUnitDetails[monthKey]) {
                monthlyUnitDetails[monthKey] = {};
              }

              // CHỈ dùng quantity thực tế
              const quantity = Number(harvest.quantity) || 0;
              const unit = harvest.unit;

              // Phân loại theo unit
              if (weightUnits.includes(unit)) {
                let weightInKg = quantity;
                if (unit === 'g') weightInKg = quantity / 1000;
                if (unit === 'ton') weightInKg = quantity * 1000;
                monthlyHarvests[monthYearKey].weight += weightInKg;
              } else if (volumeUnits.includes(unit)) {
                let volumeInLiter = quantity;
                if (unit === 'ml') volumeInLiter = quantity / 1000;
                monthlyHarvests[monthYearKey].volume += volumeInLiter;
              } else if (countUnits.includes(unit)) {
                monthlyHarvests[monthYearKey].count += quantity;
              } else if (packageUnits.includes(unit)) {
                monthlyHarvests[monthYearKey].package += quantity;
              }

              // Phân loại theo product_type
              const productType = harvest.product_type || 'other';
              const displayName = productTypeMapping[productType] || 'Khác';

              if (!monthlyProductDetails[monthKey][displayName]) {
                monthlyProductDetails[monthKey][displayName] = 0;
              }
              monthlyProductDetails[monthKey][displayName] += quantity;

              // Lưu chi tiết theo unit
              const unitDisplay = UNIT_MAPPING[unit] || unit;
              if (!monthlyUnitDetails[monthKey][unitDisplay]) {
                monthlyUnitDetails[monthKey][unitDisplay] = 0;
              }
              monthlyUnitDetails[monthKey][unitDisplay] += quantity;
            }
          }
        } catch (e) {
          console.warn('Không thể parse harvest date:', harvest.harvest_date, e);
        }
      }
    });

    // Lấy danh sách tháng (6 tháng gần nhất)
    let sortedMonthKeys = Object.keys(monthlyHarvests)
      .sort((a, b) => {
        const [monthA, yearA] = a.split('/').map(Number);
        const [monthB, yearB] = b.split('/').map(Number);
        return yearA === yearB ? monthA - monthB : yearA - yearB;
      })
      .slice(-6);

    // Format lại key cho đồng nhất
    const sortedMonths = sortedMonthKeys.map(key => {
      const [month, year] = key.split('/').map(Number);
      return `${month.toString().padStart(2, '0')}/${year}`;
    });

    // Tạo datasets cho biểu đồ line theo nhóm unit
    const weightData = sortedMonths.map(monthKey => {
      const monthYearKey = monthKey.replace(/^0+/, '');
      const monthData = monthlyHarvests[monthYearKey] || { weight: 0, volume: 0, count: 0, package: 0 };
      return Math.round(monthData.weight * 100) / 100; // Làm tròn 2 chữ số
    });

    const volumeData = sortedMonths.map(monthKey => {
      const monthYearKey = monthKey.replace(/^0+/, '');
      const monthData = monthlyHarvests[monthYearKey] || { weight: 0, volume: 0, count: 0, package: 0 };
      return Math.round(monthData.volume * 100) / 100;
    });

    const countData = sortedMonths.map(monthKey => {
      const monthYearKey = monthKey.replace(/^0+/, '');
      const monthData = monthlyHarvests[monthYearKey] || { weight: 0, volume: 0, count: 0, package: 0 };
      return monthData.count;
    });

    const packageData = sortedMonths.map(monthKey => {
      const monthYearKey = monthKey.replace(/^0+/, '');
      const monthData = monthlyHarvests[monthYearKey] || { weight: 0, volume: 0, count: 0, package: 0 };
      return monthData.package;
    });

    // Chuẩn bị dữ liệu cho biểu đồ chi tiết theo product_type
    const allProductTypes = new Set();
    sortedMonths.forEach(month => {
      const monthData = monthlyProductDetails[month] || {};
      Object.keys(monthData).forEach(productType => {
        allProductTypes.add(productType);
      });
    });

    // Chuẩn bị dữ liệu cho biểu đồ theo unit
    const allUnits = new Set();
    sortedMonths.forEach(month => {
      const monthData = monthlyUnitDetails[month] || {};
      Object.keys(monthData).forEach(unit => {
        allUnits.add(unit);
      });
    });

    // Tạo datasets cho từng loại sản phẩm
    const productTypeDatasets = Array.from(allProductTypes).slice(0, 8).map((productType, index) => {
      const colors = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40', '#7CBF4F', '#C9CBCF'];
      const color = colors[index % colors.length];
      const data = sortedMonths.map(month => {
        const monthData = monthlyProductDetails[month] || {};
        return monthData[productType] || 0;
      });

      return {
        label: productType,
        data: data,
        borderColor: color,
        backgroundColor: color + '20',
        tension: 0.4,
        fill: false,
      };
    });

    // Tạo datasets cho từng loại unit (tối đa 6 loại phổ biến nhất)
    const unitDatasets = Array.from(allUnits).slice(0, 6).map((unit, index) => {
      const colors = ['#E74C3C', '#3498DB', '#2ECC71', '#F39C12', '#9B59B6', '#1ABC9C'];
      const color = colors[index % colors.length];
      const data = sortedMonths.map(month => {
        const monthData = monthlyUnitDetails[month] || {};
        return monthData[unit] || 0;
      });

      return {
        label: unit,
        data: data,
        borderColor: color,
        backgroundColor: color + '20',
        tension: 0.4,
        fill: false,
      };
    });

    // Kiểm tra xem có dữ liệu thực tế không
    const hasRealData = weightData.some(val => val > 0) ||
      volumeData.some(val => val > 0) ||
      countData.some(val => val > 0) ||
      packageData.some(val => val > 0);

    // Nếu không có dữ liệu thực tế, tạo dữ liệu mẫu
    const finalWeightData = hasRealData ? weightData : sortedMonths.map(() => Math.random() * (100 - 10) + 10);
    const finalVolumeData = hasRealData ? volumeData : sortedMonths.map(() => Math.random() * (50 - 5) + 5);
    const finalCountData = hasRealData ? countData : sortedMonths.map(() => Math.random() * (30 - 3) + 3);
    const finalPackageData = hasRealData ? packageData : sortedMonths.map(() => Math.random() * (20 - 2) + 2);

    // Tạo biểu đồ tổng quan thu hoạch (biểu đồ radar cho 4 nhóm)
    const harvestOverviewData = {
      labels: ['Khối lượng', 'Thể tích', 'Số lượng', 'Đóng gói'],
      datasets: [{
        label: 'Tổng thu hoạch',
        data: [
          finalWeightData.reduce((a, b) => a + b, 0),
          finalVolumeData.reduce((a, b) => a + b, 0),
          finalCountData.reduce((a, b) => a + b, 0),
          finalPackageData.reduce((a, b) => a + b, 0),
        ],
        backgroundColor: 'rgba(54, 162, 235, 0.2)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 2,
      }]
    };

    // Tính tổng sản lượng theo từng loại unit (cho biểu đồ pie)
    const unitSummary = {};
    sortedMonths.forEach(month => {
      const monthData = monthlyUnitDetails[month] || {};
      Object.entries(monthData).forEach(([unit, quantity]) => {
        if (!unitSummary[unit]) unitSummary[unit] = 0;
        unitSummary[unit] += quantity;
      });
    });

    // Tạo dữ liệu cho biểu đồ pie unit (top 5)
    const topUnits = Object.entries(unitSummary)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const unitPieData = {
      labels: topUnits.map(([unit]) => unit),
      datasets: [{
        data: topUnits.map(([, quantity]) => quantity),
        backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'],
        borderWidth: 1,
      }]
    };

    return {
      charts: [
        {
          title: '📊 So sánh cây trồng & vật nuôi',
          type: 'bar',
          colClass: 'col-lg-6',
          height: '280px',
          data: comparisonData,
          options: {
            scales: { y: { beginAtZero: true } },
            plugins: { legend: { position: 'top' } },
          }
        },
        {
          title: '🥧 Top 5 đơn vị thu hoạch',
          type: 'pie',
          colClass: 'col-lg-6',
          height: '280px',
          data: unitPieData,
          options: {
            plugins: {
              legend: { position: 'right', labels: { boxWidth: 12, font: { size: 12 } } },
            },
          }
        },
        {
          title: '📈 Thu hoạch theo nhóm đơn vị',
          type: 'line',
          colClass: 'col-lg-12',
          height: '300px',
          data: {
            labels: sortedMonths,
            datasets: [
              {
                label: 'Khối lượng (kg)',
                data: finalWeightData,
                borderColor: '#E74C3C',
                backgroundColor: 'rgba(231, 76, 60, 0.1)',
                tension: 0.4,
                fill: true,
              },
              {
                label: 'Thể tích (lít)',
                data: finalVolumeData,
                borderColor: '#3498DB',
                backgroundColor: 'rgba(52, 152, 219, 0.1)',
                tension: 0.4,
                fill: true,
              },
              {
                label: 'Số lượng',
                data: finalCountData,
                borderColor: '#2ECC71',
                backgroundColor: 'rgba(46, 204, 113, 0.1)',
                tension: 0.4,
                fill: true,
              },
              {
                label: 'Đóng gói',
                data: finalPackageData,
                borderColor: '#F39C12',
                backgroundColor: 'rgba(243, 156, 18, 0.1)',
                tension: 0.4,
                fill: true,
              }
            ]
          },
          options: {
            scales: { y: { beginAtZero: true, title: { display: true, text: 'Sản lượng' } } },
            plugins: { legend: { position: 'top' } },
          }
        },
        {
          title: '📍 Tổng quan thu hoạch',
          type: 'radar',
          colClass: 'col-lg-6',
          height: '320px',
          data: harvestOverviewData,
          options: {
            scales: { r: { beginAtZero: true } },
            plugins: { legend: { display: false } },
          }
        },
        {
          title: '📊 Chi tiết theo loại sản phẩm',
          type: 'line',
          colClass: 'col-lg-6',
          height: '320px',
          data: {
            labels: sortedMonths,
            datasets: productTypeDatasets.length > 0 ? productTypeDatasets : [
              {
                label: 'Hoa quả',
                data: sortedMonths.map(() => Math.random() * (30 - 5) + 5),
                borderColor: '#28a745',
                backgroundColor: 'rgba(40, 167, 69, 0.1)',
                tension: 0.4,
              },
              {
                label: 'Thịt',
                data: sortedMonths.map(() => Math.random() * (25 - 3) + 3),
                borderColor: '#dc3545',
                backgroundColor: 'rgba(220, 53, 69, 0.1)',
                tension: 0.4,
              },
              {
                label: 'Rau củ',
                data: sortedMonths.map(() => Math.random() * (20 - 2) + 2),
                borderColor: '#20c997',
                backgroundColor: 'rgba(32, 201, 151, 0.1)',
                tension: 0.4,
              }
            ]
          },
          options: {
            scales: { y: { beginAtZero: true, title: { display: true, text: 'Sản lượng' } } },
            plugins: { legend: { position: 'right', labels: { boxWidth: 10, font: { size: 12 } } } },
          }
        }
      ]
    };
  }

  function createChart(canvasId, chartConfig) {
    const ctx = document.getElementById(canvasId)?.getContext('2d');
    if (!ctx) return;

    new Chart(ctx, {
      type: chartConfig.type,
      data: chartConfig.data,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        ...chartConfig.options
      }
    });
  }

  function renderPerformanceMetrics(harvests, farm, crops, animals, tasks) {
    // Tính toán hiệu quả theo loại farm
    let metrics = {
      completionRate: 0,
      totalHarvests: harvests?.data?.length || 0,
      averageYield: 0,
      satisfactionScore: 0,
      totalQuantityByType: {}
    };

    // Tính tỷ lệ hoàn thành công việc
    const totalTasks = tasks?.data?.length || 0;
    const completedTasks = tasks?.data?.filter(t => t.status === 'completed').length || 0;
    metrics.completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // Xử lý dựa trên loại nông trại (cây trồng hay gia súc)
    if (currentFarmType === 'plant') {
      const cropHarvests = harvests?.data?.filter(h => h.harvest_type === 'crop') || [];

      // Tính tổng sản lượng và sản lượng trung bình
      const totalYield = cropHarvests.reduce((sum, h) => sum + (h.quantity || 0), 0);
      metrics.averageYield = cropHarvests.length > 0 ? Math.round(totalYield / cropHarvests.length) : 0;

      // Nhóm theo loại sản phẩm (product_type)
      cropHarvests.forEach(harvest => {
        const productType = harvest.product_type;
        if (!metrics.totalQuantityByType[productType]) {
          metrics.totalQuantityByType[productType] = { total: 0, unit: harvest.unit, name: getHarvestProductType(productType) };
        }
        metrics.totalQuantityByType[productType].total += harvest.quantity;
      });

    } else if (currentFarmType === 'livestock') {
      const livestockHarvests = harvests?.data?.filter(h => h.harvest_type === 'livestock') || [];

      // Tính tổng sản lượng và sản lượng trung bình
      const totalProducts = livestockHarvests.reduce((sum, h) => sum + (h.quantity || 0), 0);
      metrics.averageYield = livestockHarvests.length > 0 ? Math.round(totalProducts / livestockHarvests.length) : 0;

      // Nhóm theo loại sản phẩm động vật
      livestockHarvests.forEach(harvest => {
        const productType = harvest.product_type;
        if (!metrics.totalQuantityByType[productType]) {
          metrics.totalQuantityByType[productType] = { total: 0, unit: harvest.unit, name: getHarvestProductType(productType) };
        }
        metrics.totalQuantityByType[productType].total += harvest.quantity;
      });

    } else {
      // Nếu không phải là cây trồng hay gia súc, tính tổng tất cả các sản phẩm
      const totalYield = harvests?.data?.reduce((sum, h) => sum + (h.quantity || 0), 0) || 0;
      metrics.averageYield = harvests?.data?.length > 0 ? Math.round(totalYield / harvests.data.length) : 0;

      // Nhóm tất cả các sản phẩm theo product_type
      harvests?.data?.forEach(harvest => {
        const productType = harvest.product_type;
        if (!metrics.totalQuantityByType[productType]) {
          metrics.totalQuantityByType[productType] = { total: 0, unit: harvest.unit, name: getHarvestProductType(productType) };
        }
        metrics.totalQuantityByType[productType].total += harvest.quantity;
      });
    }

    // Tính điểm hiệu quả
    metrics.satisfactionScore = calculateSatisfactionScore(crops, animals, harvests, tasks);

    // Điểm thành tích
    let achievements = [];

    if (currentFarmType === 'plant') {
      const growingCrops = crops?.data?.filter(c => c.status === 'growing').length || 0;
      if (growingCrops >= 5) {
        achievements.push({
          icon: 'fa-seedling',
          color: 'success',
          title: 'Vườn cây phát triển',
          description: `${growingCrops} cây đang phát triển`
        });
      }

      if (metrics.totalHarvests >= 3) {
        achievements.push({
          icon: 'fa-award',
          color: 'warning',
          title: 'Thu hoạch ổn định',
          description: `${metrics.totalHarvests} lần thu hoạch`
        });
      }
    } else if (currentFarmType === 'livestock') {
      const healthyAnimals = animals?.data?.filter(a => a.status === 'healthy').length || 0;
      if (healthyAnimals >= 10) {
        achievements.push({
          icon: 'fa-paw',
          color: 'primary',
          title: 'Đàn vật nuôi khỏe mạnh',
          description: `${healthyAnimals} con khỏe mạnh`
        });
      }
    }

    // Thành tích chung
    if (metrics.completionRate >= 80) {
      achievements.push({
        icon: 'fa-star',
        color: 'info',
        title: 'Hiệu suất cao',
        description: `${metrics.completionRate}% công việc hoàn thành`
      });
    }

    if (farm.established_date) {
      try {
        const establishedDate = new Date(farm.established_date.split('/').reverse().join('-'));
        const yearsRunning = new Date().getFullYear() - establishedDate.getFullYear();
        if (yearsRunning >= 2) {
          achievements.push({
            icon: 'fa-trophy',
            color: 'warning',
            title: 'Kinh nghiệm lâu năm',
            description: `${yearsRunning} năm hoạt động`
          });
        }
      } catch (e) {
        console.warn('Không thể parse established date:', farm.established_date);
      }
    }

    const html = `
      <div class="card h-100">
        <div class="card-header">
          <h5 class="mb-0"><i class="fas fa-chart-bar me-2"></i>Hiệu quả hoạt động</h5>
        </div>
        <div class="card-body">
          <div class="row mb-4">
            <!-- Cột 1: Các chỉ số hiệu quả công việc -->
            <div class="col-12 col-md-6">
              <div class="row">
                <div class="col-6 col-md-12 mb-3">
                  <div class="p-3 border rounded bg-light text-center">
                    <h3 class="text-primary mb-0">${metrics.completionRate}%</h3>
                    <small class="text-muted">Hoàn thành công việc</small>
                  </div>
                </div>
                <div class="col-6 col-md-12 mb-3">
                  <div class="p-3 border rounded bg-light text-center">
                    <h3 class="text-success mb-0">${metrics.totalHarvests}</h3>
                    <small class="text-muted">Tổng sản lượng</small>
                  </div>
                </div>
                <div class="col-6 col-md-12 mb-3">
                  <div class="p-3 border rounded bg-light text-center">
                    <h3 class="text-warning mb-0">${metrics.satisfactionScore}/10</h3>
                    <small class="text-muted">Điểm hiệu quả</small>
                  </div>
                </div>
              </div>
            </div>

            <!-- Cột 2: Các sản phẩm -->
            <div class="col-12 col-md-6">
              <div class="row mb-4" style="max-height: 400px; overflow-y: auto;">
                ${Object.entries(metrics.totalQuantityByType).map(([productType, productData]) => `
                  <div class="col-6 col-md-4 mb-3 d-flex justify-content-center">
                    <div class="card p-3 border rounded bg-light text-center w-100 h-100">
                      <h3 class="text-info mb-0">${productData.total} ${productData.unit}</h3>
                      <small class="text-muted">${productData.name}</small>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- Thành tích nổi bật -->
          ${achievements.length > 0 ? `
            <div class="border-top pt-3">
              <h6><i class="fas fa-trophy me-2"></i>Thành tích nổi bật</h6>
              <div class="achievements">
                ${achievements.map(achievement => `
                  <div class="d-flex align-items-center mb-2 p-2 bg-${achievement.color} bg-opacity-10 rounded">
                    <i class="fas ${achievement.icon} text-${achievement.color} me-3 fs-4"></i>
                    <div>
                      <strong class="text-${achievement.color}">${achievement.title}</strong>
                      <div class="small text-muted">${achievement.description}</div>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    `;

    performanceContainer.innerHTML = html;
  }

  // ========== UTILITY FUNCTIONS ==========

  function getCareActivityIcon(careType) {
    const icons = {
      'watering': '💧',
      'fertilizing': '🌿',
      'pest_control': '🐛',
      'vaccination': '💉',
      'health_check': '🏥',
      'feeding': '🥕',
      'grazing': '🌾',
      'default': '🔧'
    };
    return icons[careType] || icons.default;
  }

  function calculateSatisfactionScore(crops, animals, harvests, tasks) {
    let score = 5; // Điểm cơ bản

    if (currentFarmType === 'plant' || currentFarmType === 'mixed') {
      const growingCrops = crops?.data?.filter(c => c.status === 'growing').length || 0;
      if (growingCrops >= 3) score += 1;
      if (growingCrops >= 6) score += 1;

      const cropHarvests = harvests?.data?.filter(h => h.harvest_type === 'crop').length || 0;
      if (cropHarvests >= 2) score += 1;
    }

    if (currentFarmType === 'livestock' || currentFarmType === 'mixed') {
      const healthyAnimals = animals?.data?.filter(a => a.status === 'healthy').length || 0;
      const totalAnimals = animals?.data?.length || 1;
      const healthRatio = healthyAnimals / totalAnimals;
      if (healthRatio > 0.8) score += 1;
      if (healthRatio > 0.9) score += 1;
    }

    const completedTasks = tasks?.data?.filter(t => t.status === 'completed').length || 0;
    const totalTasks = tasks?.data?.length || 1;
    const completionRatio = completedTasks / totalTasks;
    if (completionRatio > 0.7) score += 1;
    if (completionRatio > 0.9) score += 1;

    return Math.min(score, 10);
  }

  function getCropStatusText(status) {
    const statusMap = {
      'growing': 'Đang phát triển',
      'planned': 'Kế hoạch',
      'prepared': 'Đã chuẩn bị',
      'harvested': 'Đã thu hoạch',
      'diseased': 'Bị bệnh',
      'pest': 'Sâu bệnh',
      'nutrient_deficiency': 'Thiếu dinh dưỡng',
      'water_stress': 'Thiếu nước'
    };
    return statusMap[status] || status;
  }

  function getHarvestQuality(value) {
    const qualityMap = {
      low: 'Thấp',
      medium: 'Trung bình',
      high: 'Cao',
      premium: 'Cao cấp'
    };
    return qualityMap[value] || value;
  }

  function getHarvestProductType(productType) {
    const productTypeMap = {
      'meat': 'Thịt',
      'milk': 'Sữa',
      'egg': 'Trứng',
      'wool': 'Lông',
      'honey': 'Mật ong',
      'manure': 'Phân bón',
      'bone': 'Xương',
      'skin': 'Da',
      'horn': 'Sừng',
      'feather': 'Lông vũ',
      'blood': 'Máu',
      'organ': 'Nội tạng',
      'other': 'Khác',
      'fruit': 'Hoa quả',
      'vegetable': 'Rau củ',
      'grain': 'Ngũ cốc',
      'herb': 'Thảo mộc',
      'wood': 'Gỗ',
      'fiber': 'Sợi',
      'oil': 'Dầu',
      'spice': 'Gia vị',
      'flower': 'Hoa',
      'fungus': 'Nấm'
    };
    return productTypeMap[productType] || productType;
  }

  function getPriorityText(priority) {
    const priorityMap = {
      'urgent': 'Khẩn cấp',
      'high': 'Cao',
      'medium': 'Trung bình',
      'low': 'Thấp'
    };
    return priorityMap[priority] || priority;
  }

  function getProgressBarColor(progress) {
    if (progress >= 80) return 'bg-success';
    if (progress >= 60) return 'bg-info';
    if (progress >= 40) return 'bg-primary';
    if (progress >= 20) return 'bg-warning';
    return 'bg-danger';
  }

  function getFarmTypeText(farmType) {
    const types = {
      'plant': 'Trồng trọt',
      'livestock': 'Chăn nuôi',
      'mixed': 'Hỗn hợp'
    };
    return types[farmType] || 'Không xác định';
  }

  function showLoading() {
    const containers = [
      statsContainer, alertsContainer, todayTasksContainer, progressContainer,
      mainFocusContainer, inventoryContainer, specializedContainer,
      chartsContainer, //performanceContainer
    ];

    containers.forEach(container => {
      if (container) {
        container.innerHTML = `
          <div class="text-center p-5">
            <div class="spinner-border text-primary" role="status">
              <span class="visually-hidden">Loading...</span>
            </div>
            <p class="mt-3 text-muted">Đang tải dữ liệu...</p>
          </div>
        `;
      }
    });
  }

  function hideLoading() {
    // Loading sẽ được thay thế khi render dữ liệu
  }

  function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'alert alert-danger alert-dismissible fade show';
    errorDiv.innerHTML = `
      <strong>Lỗi!</strong> ${message}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

    root.prepend(errorDiv);
  }

  // ========== GLOBAL FUNCTIONS ==========

  window.markAsCompleted = async function (id, type) {
    try {
      // Hiển thị thông báo
      const toast = document.createElement('div');
      toast.className = 'position-fixed bottom-0 end-0 p-3';
      toast.style.zIndex = '11';
      toast.innerHTML = `
        <div class="toast show" role="alert">
          <div class="toast-header bg-success text-white">
            <strong class="me-auto">Thành công!</strong>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="toast"></button>
          </div>
          <div class="toast-body">
            Đã đánh dấu ${type} ID ${id} là đã hoàn thành
          </div>
        </div>
      `;

      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 3000);

      // Refresh data
      await loadDashboardData(selectedFarmId);

    } catch (error) {
      console.error('Lỗi đánh dấu hoàn thành:', error);
      alert('Có lỗi xảy ra khi đánh dấu hoàn thành');
    }
  };
}