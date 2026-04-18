export function renderAdminSidebar() {
  return `
    <style>
      /* ===== Sidebar container ===== */
      .admin-sidebar-container {
        width: auto;
        padding: 1rem;
        background: #ffffff;
        border-radius: 0.75rem;
        font-family: 'Segoe UI', sans-serif;
        box-shadow: 0 2px 12px rgba(0,0,0,0.05);
        max-height: calc(100vh - 20px);
        overflow-y: auto;
      }

      /* ===== Sidebar links ===== */
      .admin-sidebar-container a {
        display: flex;
        align-items: center;
        padding: 0.65rem 0.75rem;
        margin-bottom: 0.5rem;
        text-decoration: none;
        border-radius: 0.5rem;
        color: #212529;
        font-weight: 500;
        transition: 0.3s;
        cursor: pointer;
      }

      .admin-sidebar-container a:hover {
        background-color: #f0f4ff;
        color: #0d6efd;
      }

      /* ===== Icon spacing ===== */
      .admin-sidebar-container i {
        min-width: 1.6rem;
        text-align: center;
      }

      /* ===== Collapse icons ===== */
      .sidebar-toggle-icon {
        transition: transform 0.3s;
      }
      .collapsed > .sidebar-toggle-icon {
        transform: rotate(-90deg);
      }

      /* ===== Dropdown menu ===== */
      .sidebar-dropdown-menu {
        list-style: none;
        padding-left: 1.5rem;
        margin-top: 0.25rem;
      }

      .sidebar-dropdown-menu a {
        display: block;
        padding: 0.4rem 0.5rem;
        margin-bottom: 0.25rem;
        border-radius: 0.5rem;
        font-size: 0.95rem;
        color: #495057;
        text-decoration: none;
        transition: 0.25s;
      }

      .sidebar-dropdown-menu a:hover {
        background-color: #e2f0ff;
        color: #0d6efd;
        transform: translateX(3px);
      }

      /* ===== Nested collapse ===== */
      .collapse .list-unstyled a {
        font-size: 0.9rem;
        padding-left: 0.75rem;
      }

      /* ===== Section spacing ===== */
      .admin-sidebar-container > div {
        margin-bottom: 0.75rem;
      }
    </style>

    <div class="admin-sidebar-container">

      <!-- DASHBOARD -->
      <div>
        <a href="/dashboard/" data-link>
          <i class="fa-solid fa-gauge-high"></i>
          <span>Bảng điều khiển</span>
        </a>
      </div>

      <!-- FARM MANAGEMENT -->
      <div>
        <a class="d-flex justify-content-between collapsed" data-bs-toggle="collapse" href="#farmManagementMenu">
          <span><i class="fa-solid fa-tractor text-success"></i> Trang trại</span>
          <i class="fa-solid fa-chevron-right sidebar-toggle-icon"></i>
        </a>
        <div class="collapse" id="farmManagementMenu">
          <ul class="sidebar-dropdown-menu">
            <!-- <li><a href="/farm/dashboard/" data-link>Dashboard</a></li> -->
            <li><a href="/farm/" data-link>Danh sách farm</a></li>
            <li><a href="/farm/members/" data-link>Thành viên</a></li>
            <li><a href="/farm/documents/" data-link>Tài liệu</a></li>
          </ul>
        </div>
      </div>

      <!-- USER MANAGEMENT -->
      <div>
        <a class="d-flex justify-content-between collapsed" data-bs-toggle="collapse" href="#userManagementMenu">
          <span><i class="fa-solid fa-users-gear text-primary"></i> Người dùng</span>
          <i class="fa-solid fa-chevron-right sidebar-toggle-icon"></i>
        </a>
        <div class="collapse" id="userManagementMenu">
          <ul class="sidebar-dropdown-menu">
            <li><a href="/users/" data-link>Tài khoản</a></li>
            <li><a href="/tokens/" data-link>Token</a></li>
          </ul>
        </div>
      </div>

      <!-- APPROVAL MANAGEMENT -->
      <div>
        <a class="d-flex justify-content-between collapsed" data-bs-toggle="collapse" href="#approvalMenu">
          <span><i class="fa-solid fa-circle-check text-success"></i> Phê duyệt</span>
          <i class="fa-solid fa-chevron-right sidebar-toggle-icon"></i>
        </a>
        <div class="collapse" id="approvalMenu">
          <ul class="sidebar-dropdown-menu">
            <!-- <li><a href="/approval/dashboard/" data-link>Dashboard phê duyệt</a></li> -->
            <li><a href="/approval/request/" data-link>Yêu cầu phê duyệt</a></li>
          </ul>
        </div>
      </div>

      <!-- NOTIFICATION MANAGEMENT -->
      <div>
        <a class="d-flex justify-content-between collapsed" data-bs-toggle="collapse" href="#notificationMenu">
          <span><i class="fa-solid fa-bell text-warning"></i> Thông báo</span>
          <i class="fa-solid fa-chevron-right sidebar-toggle-icon"></i>
        </a>
        <div class="collapse" id="notificationMenu">
          <ul class="sidebar-dropdown-menu">
            <li><a href="/notification/" data-link>Danh sách thông báo</a></li>
          </ul>
        </div>
      </div>

      <!-- CROP MANAGEMENT -->
      <div>
        <a class="d-flex justify-content-between collapsed" data-bs-toggle="collapse" href="#cropManagementMenu">
          <span><i class="fa-solid fa-seedling text-success"></i> Cây trồng</span>
          <i class="fa-solid fa-chevron-right sidebar-toggle-icon"></i>
        </a>
        <div class="collapse" id="cropManagementMenu">
          <ul class="sidebar-dropdown-menu">
            <!-- <li><a href="/crop/dashboard/" data-link>Dashboard</a></li> -->
            <li><a href="/crop/types/" data-link>Loại cây</a></li>
            <li><a href="/crop/" data-link>Danh sách</a></li>
            <li><a href="/crop/stages/" data-link>Giai đoạn</a></li>
          </ul>
        </div>
      </div>

      <!-- LIVESTOCK MANAGEMENT -->
      <div>
        <a class="d-flex justify-content-between collapsed" data-bs-toggle="collapse" href="#livestockManagementMenu">
          <span><i class="fa-solid fa-cow text-warning"></i> Vật nuôi</span>
          <i class="fa-solid fa-chevron-right sidebar-toggle-icon"></i>
        </a>
        <div class="collapse" id="livestockManagementMenu">
          <ul class="sidebar-dropdown-menu">
            <!-- <li><a href="/livestock/dashboard/" data-link>Dashboard</a></li> -->
            <li><a href="/livestock/animaltype/" data-link>Loại vật nuôi</a></li>
            <li><a href="/livestock/breed/" data-link>Giống</a></li>
            <li><a href="/livestock/animal/" data-link>Danh sách</a></li>
          </ul>
        </div>
      </div>

      <!-- HARVEST MANAGEMENT -->
      <div>
        <a class="d-flex justify-content-between collapsed" data-bs-toggle="collapse" href="#harvestManagementMenu">
          <span><i class="fa-solid fa-apple-whole text-success"></i> Thu hoạch</span>
          <i class="fa-solid fa-chevron-right sidebar-toggle-icon"></i>
        </a>
        <div class="collapse" id="harvestManagementMenu">
          <ul class="sidebar-dropdown-menu">
            <li><a href="/harvest/" data-link>Thu hoạch</a></li>
          </ul>
        </div>
      </div>

      <!-- OPERATIONS -->
      <div>
        <a class="d-flex justify-content-between collapsed" data-bs-toggle="collapse" href="#operationsMenu">
          <span><i class="fa-solid fa-list-check text-info"></i> Hoạt động</span>
          <i class="fa-solid fa-chevron-right sidebar-toggle-icon"></i>
        </a>
        <div class="collapse" id="operationsMenu">
          <ul class="sidebar-dropdown-menu">
            <!-- <li><a href="/operations/dashboard/" data-link>Dashboard</a></li> -->
            <li><a href="/operations/task/" data-link>Công việc</a></li>
            <li><a href="/operations/taskattachment/" data-link>File đính kèm</a></li>
            <li><a href="/operations/taskcategory/" data-link>Danh mục công việc</a></li>
            <li><a href="/operations/taskreport/" data-link>Báo cáo công việc</a></li>
            <li>
              <a class="d-flex justify-content-between collapsed" data-bs-toggle="collapse" href="#careMenu">
                <span>Kế hoạch chăm sóc</span>
                <i class="fa-solid fa-chevron-right sidebar-toggle-icon"></i>
              </a>
              <ul class="collapse list-unstyled ps-3 mt-2" id="careMenu">
                <li><a href="/operations/careActivity/" data-link>Hoạt động chăm sóc</a></li>
                <li><a href="/operations/carePlan/" data-link>Lập kế hoạch</a></li>
              </ul>
            </li>
          </ul>
        </div>
      </div>

      <!-- INVENTORY -->
      <div>
        <a class="d-flex justify-content-between collapsed" data-bs-toggle="collapse" href="#inventoryMenu">
          <span><i class="fa-solid fa-boxes-stacked text-secondary"></i> Kho</span>
          <i class="fa-solid fa-chevron-right sidebar-toggle-icon"></i>
        </a>
        <div class="collapse" id="inventoryMenu">
          <ul class="sidebar-dropdown-menu">
            <!-- <li><a href="/inventory/dashboard/" data-link>Dashboard</a></li> -->
            <li><a href="/inventory/suppliers/" data-link>Nhà cung cấp</a></li>
            <li><a href="/inventory/categories/" data-link>Danh mục</a></li>
            <li><a href="/inventory/items/" data-link>Vật tư</a></li>
            <li><a href="/inventory/transactions/" data-link>Nhập/Xuất kho</a></li>
            <li><a href="/inventory/storages/" data-link>Kho</a></li>
          </ul>
        </div>
      </div>
    
      <!-- SALES -->
      <!-- 
      <div>
        <a class="d-flex justify-content-between collapsed" data-bs-toggle="collapse" href="#salesMenu">
          <span><i class="fa-solid fa-cart-shopping text-danger"></i> Bán hàng</span>
          <i class="fa-solid fa-chevron-right sidebar-toggle-icon"></i>
        </a>
        <div class="collapse" id="salesMenu">
          <ul class="sidebar-dropdown-menu">
            <li><a href="/sales/dashboard/" data-link>Dashboard</a></li>
            <li><a href="/sales/productcategory/" data-link>Danh mục SP</a></li>
            <li><a href="/sales/product/" data-link>Sản phẩm</a></li>
            <li><a href="/sales/order/" data-link>Đơn hàng</a></li>
            <li><a href="/sales/voucher/" data-link>Khuyến mãi</a></li>
            <li><a href="/sales/cart/" data-link>Giỏ hàng</a></li>
            <li><a href="/sales/cartitem/" data-link>Chi tiết giỏ hàng</a></li>
            <li><a href="/sales/orderitem/" data-link>Chi tiết đơn hàng</a></li>
            <li><a href="/sales/voucherproducts/" data-link>Sản phẩm KM</a></li>
            <li><a href="/sales/vouchercategories/" data-link>Danh mục KM</a></li>
            <li><a href="/sales/voucherusage/" data-link>Lượt sử dụng KM</a></li>
            <li><a href="/sales/productimage/" data-link>Ảnh sản phẩm</a></li>
            <li><a href="/sales/productreview/" data-link>Đánh giá sản phẩm</a></li>
          </ul>
        </div>
      </div>
      -->

      <!-- FIELD MONITORING -->
      <div>
        <a class="d-flex justify-content-between collapsed" data-bs-toggle="collapse" href="#fieldMonitoringMenu">
          <span><i class="fa-solid fa-binoculars text-info"></i> Giám sát</span>
          <i class="fa-solid fa-chevron-right sidebar-toggle-icon"></i>
        </a>
        <div class="collapse" id="fieldMonitoringMenu">
          <ul class="sidebar-dropdown-menu">
            <li><a href="/field_monitoring/" data-link>Nhật ký giám sát</a></li>
          </ul>
        </div>
      </div>

      <!-- ANALYTICS -->
      <div>
        <a class="d-flex justify-content-between collapsed" data-bs-toggle="collapse" href="#analyticsMenu">
          <span><i class="fa-solid fa-chart-pie"></i> Báo cáo</span>
          <i class="fa-solid fa-chevron-right sidebar-toggle-icon"></i>
        </a>
        <div class="collapse" id="analyticsMenu">
          <ul class="sidebar-dropdown-menu">
            <!-- <li><a href="/analytics/dashboard/" data-link>Dashboard</a></li> -->
            <li><a href="/analytics/reports/" data-link>Báo cáo đã tạo</a></li>
            <li><a href="/analytics/scheduledReports/" data-link>Báo cáo định kỳ</a></li>
          </ul>
        </div>
      </div>

      <!-- CONFIGURATIONS -->
      <div>
        <a class="d-flex justify-content-between collapsed" data-bs-toggle="collapse" href="#configurationsMenu">
          <span><i class="fa-solid fa-sliders"></i> Hệ thống</span>
          <i class="fa-solid fa-chevron-right sidebar-toggle-icon"></i>
        </a>
        <div class="collapse" id="configurationsMenu">
          <ul class="sidebar-dropdown-menu">
            <li><a href="/configurations/" data-link>Danh sách cấu hình</a></li>
            <li><a href="/api_managers/" data-link>Cấu hình API</a></li>
            <li><a href="/analytics/dashBoards/" data-link>Bảng điều khiển</a></li>
            <li><a href="/warning/" data-link>Cảnh báo</a></li>
          </ul>
        </div>
      </div>

    </div>
  `;
}
