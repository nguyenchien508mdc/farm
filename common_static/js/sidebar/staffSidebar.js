export function renderStaffSidebar() {
  return `
    <style>
      /* ===== Sidebar container ===== */
      .staff-sidebar-container {
        width: 100%;
        max-width: 300px;
        padding: 1rem 1.25rem;
        background: #ffffff;
        border-radius: 0.75rem;
        font-family: 'Segoe UI', sans-serif;
        box-shadow: 0 3px 15px rgba(0,0,0,0.08);
        position: sticky;
        top: 70px;
        height: calc(100vh - 70px);
        overflow-y: auto;
      }

      /* ===== Section title ===== */
      .staff-sidebar-section-title {
        font-weight: 700;
        font-size: 0.9rem;
        color: #6c757d;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        margin: 1.5rem 0 0.75rem 0.25rem;
      }

      /* ===== Links ===== */
      .staff-sidebar-container a {
        display: flex;
        align-items: center;
        justify-content: space-between;
        text-decoration: none;
        font-weight: 500;
        padding: 0.65rem 0.75rem;
        border-radius: 0.6rem;
        color: #212529;
        background-color: #f8f9fa;
        margin-bottom: 0.5rem;
        border: 1px solid transparent;
        transition: all 0.25s ease;
      }

      .staff-sidebar-container a:hover {
        background-color: #e9f2ff;
        color: #0d6efd;
        border-color: #b6d4fe;
        box-shadow: 0 2px 6px rgba(13,110,253,0.12);
      }

      /* ===== Icons ===== */
      .staff-sidebar-container a i {
        margin-right: 0.75rem;
        font-size: 1.1rem;
        min-width: 26px;
        text-align: center;
      }

      /* ===== Toggle icon for collapse ===== */
      .sidebar-toggle-icon {
        transition: transform 0.3s ease;
      }
      .collapsed > .sidebar-toggle-icon {
        transform: rotate(-90deg);
      }

      /* ===== Submenu ===== */
      .sidebar-dropdown-menu {
        list-style: none;
        padding-left: 1.5rem;
        margin-top: 0.25rem;
      }

      .sidebar-dropdown-menu a {
        display: block;
        font-size: 0.95rem;
        color: #495057;
        background-color: #f8f9fa;
        border-radius: 0.5rem;
        padding: 0.55rem 1rem;
        margin-bottom: 0.4rem;
        text-decoration: none;
        transition: all 0.25s ease;
      }

      .sidebar-dropdown-menu a:hover {
        background-color: #e7f1ff;
        color: #0d6efd;
        box-shadow: inset 3px 0 0 #0d6efd;
        font-weight: 500;
      }

      /* ===== Active link ===== */
      .staff-sidebar-container a.active {
        background-color: #0d6efd;
        color: #fff;
        box-shadow: 0 2px 6px rgba(13,110,253,0.2);
      }
      .staff-sidebar-container a.active i {
        color: #fff !important;
      }

      /* ===== Responsive ===== */
      @media (max-width: 768px) {
        .staff-sidebar-container {
          position: relative;
          top: 0;
          height: auto;
          box-shadow: none;
          border-radius: 0;
        }
      }
    </style>

    <div class="staff-sidebar-container">
      <div style="display: flex; align-items: center;">
        <a href="/dashboard/" data-link style="text-decoration: none; display: flex; align-items: center;">
          <i class="fa-solid fa-gauge-high" ></i>
          <span >Bảng điều khiển</span>
        </a>
      </div>
      <!-- Section: Sản xuất -->
      <div>
        <div class="staff-sidebar-section-title">Sản xuất</div>

        <!-- Cây trồng -->
        <a class="collapsed" data-bs-toggle="collapse" href="#cropMenu">
          <span><i class="fa-solid fa-seedling text-success"></i> Cây trồng</span>
          <i class="fa-solid fa-chevron-right sidebar-toggle-icon"></i>
        </a>
        <div class="collapse" id="cropMenu">
          <ul class="sidebar-dropdown-menu">
            <li><a href="/crop/" data-link>Danh sách cây trồng</a></li>
            <li><a href="/crop/stages/" data-link>Giai đoạn</a></li>
            <li><a href="/crop/types/" data-link>Loại cây</a></li>
          </ul>
        </div>

        <!-- Vật nuôi -->
        <a class="collapsed" data-bs-toggle="collapse" href="#livestockMenu">
          <span><i class="fa-solid fa-cow text-warning"></i> Vật nuôi</span>
          <i class="fa-solid fa-chevron-right sidebar-toggle-icon"></i>
        </a>
        <div class="collapse" id="livestockMenu">
          <ul class="sidebar-dropdown-menu">
            <li><a href="/livestock/" data-link>Danh sách vật nuôi</a></li>
            <li><a href="/livestock/breeds/" data-link>Giống vật nuôi</a></li>
            <li><a href="/livestock/animaltype/" data-link>Loại vật nuôi</a></li>
          </ul>
        </div>

        <!-- thu hoạch -->
        <a class="collapsed" data-bs-toggle="collapse" href="#harvestMenu">
          <span><i class="fa-solid fa-apple-whole text-success"></i> Thu hoạch</span>
          <i class="fa-solid fa-chevron-right sidebar-toggle-icon"></i>
        </a>
        <div class="collapse" id="harvestMenu">
          <ul class="sidebar-dropdown-menu">
            <li><a href="/harvest/" data-link>Thu hoạch</a></li>
          </ul>
        </div>

        <!-- Hoạt động -->
        <a class="collapsed" data-bs-toggle="collapse" href="#activitiesMenu">
          <span><i class="fa-solid fa-list-check text-info"></i> Hoạt động</span>
          <i class="fa-solid fa-chevron-right sidebar-toggle-icon"></i>
        </a>
        <div class="collapse" id="activitiesMenu">
          <ul class="sidebar-dropdown-menu">
            <li><a href="/tasks/" data-link>Công việc</a></li>
            <li><a href="/fertilizing/" data-link>Bón phân</a></li>
            <li><a href="/irrigation/" data-link>Tưới tiêu</a></li>
            <li><a href="/warning/" data-link>Cảnh báo</a></li>
          </ul>
        </div>
      </div>

      <!-- Section: Kho & Bán hàng -->
      <div>
        <div class="staff-sidebar-section-title">Kho & Bán hàng</div>

        <!-- Kho vật tư -->
        <a class="collapsed" data-bs-toggle="collapse" href="#inventoryMenu">
          <span><i class="fa-solid fa-boxes-stacked text-secondary"></i> Kho vật tư</span>
          <i class="fa-solid fa-chevron-right sidebar-toggle-icon"></i>
        </a>
        <div class="collapse" id="inventoryMenu">
          <ul class="sidebar-dropdown-menu">
            <li><a href="/inventory/" data-link>Vật tư tồn kho</a></li>
            <li><a href="/inventory/input/" data-link>Nhập kho</a></li>
            <li><a href="/inventory/output/" data-link>Xuất kho</a></li>
            <li><a href="/suppliers/" data-link>Nhà cung cấp</a></li>
          </ul>
        </div>

        <!-- Bán hàng -->
        <a class="collapsed" data-bs-toggle="collapse" href="#salesMenu">
          <span><i class="fa-solid fa-shop text-success"></i> Bán hàng</span>
          <i class="fa-solid fa-chevron-right sidebar-toggle-icon"></i>
        </a>
        <div class="collapse" id="salesMenu">
          <ul class="sidebar-dropdown-menu">
            <li><a href="/sales/products/" data-link>Sản phẩm</a></li>
            <li><a href="/sales/orders/" data-link>Đơn hàng</a></li>
          </ul>
        </div>
      </div>

      <!-- Section: Báo cáo & Hồ sơ -->
      <div>
        <div class="staff-sidebar-section-title">Báo cáo & Hồ sơ</div>
        <a href="/analytics/" data-link>
          <i class="fa-solid fa-chart-line text-primary"></i>
          <span>Phân tích năng suất</span>
        </a>
        <a href="/profile/" data-link>
          <i class="fa-solid fa-user text-secondary"></i>
          <span>Thông tin cá nhân</span>
        </a>
      </div>
    </div>
  `;
}
