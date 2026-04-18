export function renderCustomerSidebar() {
  return `
    <style>
      /* ===== Sidebar container ===== */
      .customer-sidebar-container {
        width: 100%;
        max-width: 320px;
        padding: 1.25rem 1rem;
        background: #ffffff;
        border-radius: 0.75rem;
        font-family: 'Segoe UI', sans-serif;
        box-shadow: 0 3px 15px rgba(0, 0, 0, 0.08);
        position: sticky;
        top: 70px;
        height: calc(100vh - 70px);
        overflow-y: auto;
      }

      /* ===== Section title ===== */
      .customer-sidebar-section-title {
        font-weight: 700;
        font-size: 0.9rem;
        color: #6c757d;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        margin: 1.5rem 0 0.75rem 0.5rem;
      }

      /* ===== Links ===== */
      .customer-sidebar-container a {
        display: flex;
        align-items: center;
        text-decoration: none;
        font-weight: 500;
        padding: 0.65rem 0.75rem;
        border-radius: 0.6rem;
        color: #343a40;
        background-color: #f8f9fa;
        margin-bottom: 0.5rem;
        border: 1px solid transparent;
        transition: all 0.25s ease;
      }

      .customer-sidebar-container a:hover {
        background-color: #e7f1ff;
        color: #0d6efd;
        border-color: #b6d4fe;
        box-shadow: 0 2px 6px rgba(13, 110, 253, 0.15);
      }

      /* ===== Icons ===== */
      .customer-sidebar-container a i {
        margin-right: 0.75rem;
        font-size: 1.1rem;
        min-width: 26px;
        text-align: center;
      }

      /* ===== Active link ===== */
      .customer-sidebar-container a.active {
        background-color: #0d6efd;
        color: #fff;
        box-shadow: 0 2px 6px rgba(13, 110, 253, 0.2);
      }
      .customer-sidebar-container a.active i {
        color: #fff !important;
      }

      /* ===== Collapsible submenu ===== */
      .customer-sidebar-container .collapse .sidebar-dropdown-menu {
        list-style: none;
        padding-left: 1.5rem;
        margin-top: 0.25rem;
      }
      .customer-sidebar-container .collapse .sidebar-dropdown-menu a {
        display: block;
        padding: 0.4rem 0.5rem;
        margin-bottom: 0.25rem;
        border-radius: 0.5rem;
        font-size: 0.95rem;
        color: #495057;
        transition: 0.25s;
      }
      .customer-sidebar-container .collapse .sidebar-dropdown-menu a:hover {
        background-color: #e2f0ff;
        color: #0d6efd;
        transform: translateX(3px);
      }

      /* ===== Responsive ===== */
      @media (max-width: 768px) {
        .customer-sidebar-container {
          position: relative;
          top: 0;
          height: auto;
          box-shadow: none;
          border-radius: 0;
        }
      }
    </style>

    <div class="customer-sidebar-container">

      <!-- MAIN SECTION -->
      <div>
        <div class="customer-sidebar-section-title">Tổng quan</div>
        <a href="/dashboard/" data-link>
          <i class="fa-solid fa-gauge-high text-primary"></i>
          <span>Trang chính</span>
        </a>
        <a href="/profile/" data-link>
          <i class="fa-solid fa-user text-secondary"></i>
          <span>Hồ sơ cá nhân</span>
        </a>
      </div>

      <!-- SHOPPING SECTION -->
      <div>
        <div class="customer-sidebar-section-title">Mua sắm</div>
        <a class="d-flex justify-content-between collapsed" data-bs-toggle="collapse" href="#productsMenu">
          <span><i class="fa-solid fa-seedling text-success"></i> Nông sản</span>
          <i class="fa-solid fa-chevron-right sidebar-toggle-icon"></i>
        </a>
        <div class="collapse" id="productsMenu">
          <ul class="sidebar-dropdown-menu">
            <li><a href="/products/" data-link>Danh sách sản phẩm</a></li>
            <li><a href="/cart/" data-link>Giỏ hàng</a></li>
            <li><a href="/orders/" data-link>Đơn hàng</a></li>
            <li><a href="/vouchers/" data-link>Ưu đãi & Voucher</a></li>
          </ul>
        </div>
      </div>

      <!-- SUPPORT SECTION -->
      <div>
        <div class="customer-sidebar-section-title">Hỗ trợ</div>
        <a href="/notification/" data-link>
          <i class="fa-solid fa-bell text-warning"></i>
          <span>Thông báo</span>
        </a>
        <a href="/support/" data-link>
          <i class="fa-solid fa-circle-question text-primary"></i>
          <span>Trung tâm hỗ trợ</span>
        </a>
        <a href="/feedback/" data-link>
          <i class="fa-solid fa-comment-dots text-success"></i>
          <span>Góp ý & Đánh giá</span>
        </a>
      </div>

    </div>
  `;
}
