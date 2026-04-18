export const labelMaps = {
  // Django system tables
  django_migrations: {
    app: 'Ứng dụng',
    name: 'Tên migration',
    applied: 'Thời gian áp dụng'
  },
  django_admin_log: {
    object_id: 'ID đối tượng',
    object_repr: 'Mô tả đối tượng',
    action_flag: 'Cờ hành động',
    change_message: 'Thông điệp thay đổi',
    action_time: 'Thời gian hành động'
  },
  django_content_type: {
    app_label: 'Nhãn ứng dụng',
    model: 'Model'
  },
  django_session: {
    session_key: 'Khóa phiên',
    session_data: 'Dữ liệu phiên',
    expire_date: 'Ngày hết hạn'
  },

  // Auth tables
  auth_group: {
    name: 'Tên nhóm'
  },
  auth_permission: {
    codename: 'Mã quyền',
    name: 'Tên quyền'
  },
  auth_group_permissions: {
    group_id: 'ID nhóm',
    permission_id: 'ID quyền'
  },

  // Core tables
  core_user: {
    username: 'Tên đăng nhập',
    first_name: 'Tên',
    last_name: 'Họ',
    email: 'Email',
    phone_number: 'Số điện thoại',
    address: 'Địa chỉ',
    date_of_birth: 'Ngày sinh',
    role: 'Vai trò',
    is_verified: 'Đã xác thực',
    is_active: 'Đang hoạt động',
    is_staff: 'Là nhân viên',
    is_superuser: 'Là superuser',
    date_joined: 'Ngày tham gia',
    last_login: 'Lần đăng nhập cuối',
    profile_picture: 'Ảnh đại diện',
    current_farm_id: 'Nông trại hiện tại'
  },
  core_user_groups: {
    user_id: 'ID người dùng',
    group_id: 'ID nhóm'
  },
  core_user_user_permissions: {
    user_id: 'ID người dùng',
    permission_id: 'ID quyền'
  },
  core_configuration: {
    config_type: 'Loại cấu hình',
    name: 'Tên',
    config: 'Cấu hình',
    description: 'Mô tả',
    version: 'Phiên bản',
    is_default: 'Mặc định',
    is_active: 'Đang hoạt động'
  },
  core_token: {
    token: 'Token',
    token_type: 'Loại token',
    expires_at: 'Thời gian hết hạn',
    user_agent: 'User Agent',
    ip_address: 'Địa chỉ IP',
    is_used: 'Đã sử dụng',
    session_id: 'ID phiên'
  },

  // Farm tables
  farm_farm: {
    name: 'Tên nông trại',
    slug: 'Slug',
    location: 'Địa điểm',
    area: 'Diện tích',
    farm_type: 'Loại nông trại',
    description: 'Mô tả',
    is_active: 'Đang hoạt động',
    established_date: 'Ngày thành lập',
    logo: 'Logo'
  },
  farm_farmmembership: {
    role: 'Vai trò',
    joined_date: 'Ngày tham gia',
    is_active: 'Đang hoạt động',
    can_approve: 'Có quyền phê duyệt'
  },
  farm_farmdocument: {
    document_type: 'Loại tài liệu',
    title: 'Tiêu đề',
    file_url: 'Tệp',
    issue_date: 'Ngày phát hành',
    expiry_date: 'Ngày hết hạn',
    description: 'Mô tả'
  },

  // Crop tables
  crop_croptype: {
    name: 'Tên loại cây',
    scientific_name: 'Tên khoa học',
    description: 'Mô tả',
    growth_duration: 'Thời gian sinh trưởng',
    optimal_temperature_min: 'Nhiệt độ tối thiểu',
    optimal_temperature_max: 'Nhiệt độ tối đa',
    optimal_ph_min: 'pH tối thiểu',
    optimal_ph_max: 'pH tối đa',
    image_url: 'Hình ảnh',
  },
  crop_crop: {
    variety: 'Giống',
    status: 'Trạng thái',
    planting_date: 'Ngày trồng',
    harvest_date: 'Ngày thu hoạch',
    area: 'Diện tích',
    expected_yield: 'Sản lượng dự kiến',
    actual_yield: 'Sản lượng thực tế',
    notes: 'Ghi chú'
  },
  crop_cropstage: {
    name: 'Tên giai đoạn',
    start_date: 'Ngày bắt đầu',
    end_date: 'Ngày kết thúc',
    description: 'Mô tả',
    completed: 'Đã hoàn thành'
  },

  // Livestock tables
  livestock_animaltype: {
    name: 'Tên loại',
    scientific_name: 'Tên khoa học',
    description: 'Mô tả',
    average_lifespan: 'Tuổi thọ trung bình',
    maturity_age: 'Tuổi trưởng thành',
    image_url: 'Hình ảnh',
  },
  livestock_breed: {
    name: 'Tên giống',
    origin: 'Nguồn gốc',
    characteristics: 'Đặc điểm'
  },
  livestock_animal: {
    identification_number: 'Số định danh',
    gender: 'Giới tính',
    birth_date: 'Ngày sinh',
    acquisition_date: 'Ngày nhập',
    acquisition_source: 'Nguồn nhập',
    status: 'Trạng thái',
    notes: 'Ghi chú',
    mother_id: 'ID mẹ'
  },

  // Inventory tables
  inventory_inventoryitem: {
    name: 'Tên vật tư',
    item_type: 'Loại vật tư',
    unit: 'Đơn vị',
    current_stock: 'Tồn kho hiện tại',
    min_stock_level: 'Mức tồn kho tối thiểu',
    description: 'Mô tả',
    storage_conditions: 'Điều kiện bảo quản'
  },
  inventory_inventoryitemcategory: {
    name: 'Tên danh mục',
    description: 'Mô tả',
    parent_id: 'ID danh mục cha'
  },
  inventory_supplier: {
    name: 'Tên nhà cung cấp',
    contact_person: 'Người liên hệ',
    phone: 'Số điện thoại',
    email: 'Email',
    address: 'Địa chỉ',
    tax_code: 'Mã số thuế',
    rating: 'Đánh giá',
    is_active: 'Đang hoạt động'
  },
  inventory_storage: {
    name: 'Tên kho'
  },
  inventory_inventorytransaction: {
    transaction_type: 'Loại giao dịch',
    quantity: 'Số lượng',
    date: 'Ngày',
    reference_number: 'Số tham chiếu',
    notes: 'Ghi chú',
    related_object_id: 'ID đối tượng liên quan',
    storage_location_id: 'ID vị trí kho'
  },

  // Harvest tables
  harvest_harvest: {
    harvest_date: 'Ngày thu hoạch',
    quantity: 'Số lượng',
    unit: 'Đơn vị',
    quality: 'Chất lượng',
    notes: 'Ghi chú',
    storage_location_id: 'ID vị trí kho'
  },

  // Operations tables
  operations_task: {
    title: 'Tiêu đề',
    description: 'Mô tả',
    due_date: 'Ngày hết hạn',
    start_date: 'Ngày bắt đầu',
    priority: 'Độ ưu tiên',
    status: 'Trạng thái',
    area: 'Khu vực',
    completed_date: 'Ngày hoàn thành',
    assigned_to_id: 'ID người được giao',
    assigned_by_id: 'ID người giao',
    related_object_id: 'ID đối tượng liên quan'
  },
  operations_taskcategory: {
    name: 'Tên danh mục',
    description: 'Mô tả',
    color: 'Màu sắc'
  },
  operations_taskreport: {
    report_date: 'Ngày báo cáo',
    content: 'Nội dung',
    progress: 'Tiến độ',
    reporter_id: 'ID người báo cáo'
  },
  operations_taskattachment: {
    file_url: 'Tệp',
    description: 'Mô tả',
    uploaded_by_id: 'ID người tải lên'
  },
  operations_careplan: {
    name: 'Tên kế hoạch',
    start_date: 'Ngày bắt đầu',
    end_date: 'Ngày kết thúc',
    details_file: 'Tệp chi tiết',
    notes: 'Ghi chú',
    care_type: 'Loại chăm sóc',
    object_id: 'ID đối tượng'
  },
  operations_careactivity: {
    date: 'Ngày',
    amount: 'Số lượng',
    unit: 'Đơn vị',
    status: 'Trạng thái',
    report_file: 'Tệp báo cáo',
    notes: 'Ghi chú',
    area: 'Khu vực',
    item_id: 'ID vật tư',
    care_plan_id: 'ID kế hoạch chăm sóc'
  },

  // Sales tables
  sales_product: {
    name: 'Tên sản phẩm',
    description: 'Mô tả',
    price: 'Giá',
    unit: 'Đơn vị',
    stock: 'Tồn kho',
    is_available: 'Có sẵn',
    image_url: 'Hình ảnh',
    slug: 'Slug',
    sku: 'SKU',
    expiry_date: 'Ngày hết hạn',
    is_organic: 'Hữu cơ',
    product_type: 'Loại sản phẩm',
    production_date: 'Ngày sản xuất'
  },
  sales_productcategory: {
    name: 'Tên danh mục',
    description: 'Mô tả',
    image_url: 'Hình ảnh',
    is_featured: 'Nổi bật',
    slug: 'Slug',
    parent_id: 'ID danh mục cha'
  },
  sales_productimage: {
    image_url: 'Hình ảnh',
    alt_text: 'Văn bản thay thế',
    is_default: 'Mặc định',
    display_order: 'Thứ tự hiển thị'
  },
  sales_productreview: {
    rating: 'Đánh giá',
    comment: 'Bình luận',
    is_approved: 'Đã phê duyệt'
  },
  sales_cart: {
    session_key: 'Khóa phiên',
    discount_amount: 'Số tiền giảm giá',
    note: 'Ghi chú',
    voucher_id: 'ID voucher'
  },
  sales_cartitem: {
    quantity: 'Số lượng',
    price: 'Giá',
    applied_discount: 'Giảm giá áp dụng'
  },
  sales_order: {
    status: 'Trạng thái',
    payment_method: 'Phương thức thanh toán',
    payment_status: 'Trạng thái thanh toán',
    shipping_address: 'Địa chỉ giao hàng',
    contact_phone: 'Số điện thoại liên hệ',
    subtotal: 'Tạm tính',
    discount_amount: 'Giảm giá',
    shipping_fee: 'Phí vận chuyển',
    total: 'Tổng cộng',
    tracking_number: 'Mã theo dõi',
    note: 'Ghi chú',
    customer_id: 'ID khách hàng'
  },
  sales_orderitem: {
    quantity: 'Số lượng',
    price: 'Giá',
    discount_amount: 'Giảm giá'
  },
  sales_voucher: {
    code: 'Mã voucher',
    name: 'Tên voucher',
    description: 'Mô tả',
    discount_type: 'Loại giảm giá',
    discount_value: 'Giá trị giảm giá',
    apply_to: 'Áp dụng cho',
    min_order_value: 'Giá trị đơn hàng tối thiểu',
    max_discount_amount: 'Giảm giá tối đa',
    start_date: 'Ngày bắt đầu',
    end_date: 'Ngày kết thúc',
    max_usage: 'Số lần sử dụng tối đa',
    current_usage: 'Số lần đã sử dụng',
    is_active: 'Đang hoạt động',
    allow_combined: 'Cho phép kết hợp',
    for_first_time_buyers: 'Cho người mua lần đầu'
  },
  sales_voucherusage: {
    discount_amount: 'Số tiền giảm giá',
    applied_at: 'Thời gian áp dụng',
    order_id: 'ID đơn hàng'
  },
  sales_voucher_categories: {
    voucher_id: 'ID voucher',
    productcategory_id: 'ID danh mục sản phẩm'
  },
  sales_voucher_products: {
    voucher_id: 'ID voucher',
    product_id: 'ID sản phẩm'
  },

  // Analytics tables
  analytics_dashboard: {
    name: 'Tên dashboard',
    config: 'Cấu hình',
    is_default: 'Mặc định',
    updated_at: 'Cập nhật lúc'
  },
  analytics_report: {
    report_type: 'Loại báo cáo',
    title: 'Tiêu đề',
    start_date: 'Ngày bắt đầu',
    end_date: 'Ngày kết thúc',
    generated_at: 'Thời gian tạo',
    status: 'Trạng thái',
    description: 'Mô tả',
    file_url: 'Tệp',
  },
  analytics_scheduledreport: {
    report_type: 'Loại báo cáo',
    title: 'Tiêu đề',
    interval: 'Chu kỳ',
    start_date: 'Ngày bắt đầu',
    is_active: 'Đang hoạt động',
    last_generated: 'Lần tạo cuối'
  },
  analytics_scheduledreport_recipients: {
    scheduledreport_id: 'ID báo cáo định kỳ',
    user_id: 'ID người dùng'
  },

  // Field monitoring
  field_monitoring_fieldmonitoring: {
    monitoring_date: 'Ngày giám sát',
    location: 'Vị trí',
    gps_coordinates: 'Tọa độ GPS',
    data_file: 'Tệp dữ liệu',
    data_json: 'Dữ liệu JSON',
    summary: 'Tóm tắt',
    image: 'Hình ảnh',
    image_url: 'Hình ảnh',
    object_id: 'ID đối tượng'
  },

  // Approval tables
  approval_approvalrequest: {
    status: 'Trạng thái',
    request_date: 'Ngày yêu cầu',
    approval_date: 'Ngày phê duyệt',
    notes: 'Ghi chú',
    response_notes: 'Ghi chú phản hồi',
    approver_id: 'ID người phê duyệt',
    requester_id: 'ID người yêu cầu',
    data: 'Dữ liệu'
  },

  // Notification tables
  notification_notification: {
    title: 'Tiêu đề',
    message: 'Nội dung',
    target_user_role: 'Vai trò người dùng mục tiêu',
    target_farm_role: 'Vai trò nông trại mục tiêu',
    notification_type: 'Loại thông báo',
    status: 'Trạng thái',
    sent_at: 'Thời gian gửi',
    priority: 'Độ ưu tiên',
    is_read: 'Đã đọc',
    related_service_name: 'Tên dịch vụ liên quan',
    related_object_id: 'ID đối tượng liên quan',
    related_object_name: 'Tên đối tượng liên quan',
    expiration_date: 'Ngày hết hạn',
    action_url: 'URL hành động',
    error_message: 'Thông báo lỗi'
  },

  // Reset tokens
  reset_tokens: {
    token: 'Token',
    expires_at: 'Thời gian hết hạn',
    user_id: 'ID người dùng'
  }
};