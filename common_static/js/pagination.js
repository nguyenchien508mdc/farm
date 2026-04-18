export function renderPagination(root, totalPages, currentPage, onPageChange) {
  const paginationEl = root.querySelector('.pagination');
  if (!paginationEl || totalPages <= 1) {
    if (paginationEl) paginationEl.innerHTML = '';
    return;
  }

  // Render HTML trực tiếp - KHÔNG HIỆU ỨNG để tránh giật
  let html = '';

  // Prev button
  if (currentPage > 1) {
    html += `<button class="btn btn-sm btn-outline-primary me-1" data-page="${currentPage - 1}">&lt;</button>`;
  }

  // Pages logic (giữ nguyên)
  const pages = [];
  const maxVisible = 5;
  if (totalPages <= maxVisible) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (currentPage > 3) pages.push('...');
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (currentPage < totalPages - 2) pages.push('...');
    pages.push(totalPages);
  }

  // Render pages
  pages.forEach(page => {
    if (page === '...') {
      html += `<span class="btn btn-sm btn-light disabled me-1">...</span>`;
    } else {
      const isActive = page === currentPage;
      html += `<button class="btn btn-sm me-1 ${isActive ? 'btn-primary' : 'btn-outline-primary'}" 
                      data-page="${page}">${page}</button>`;
    }
  });

  // Next button
  if (currentPage < totalPages) {
    html += `<button class="btn btn-sm btn-outline-primary me-1" data-page="${currentPage + 1}">&gt;</button>`;
  }

  // QUAN TRỌNG: Cập nhật trực tiếp không hiệu ứng
  paginationEl.innerHTML = html;

  // Event listeners đơn giản
  paginationEl.querySelectorAll('button[data-page]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const newPage = parseInt(btn.dataset.page);
      if (!isNaN(newPage) && newPage !== currentPage) {
        onPageChange(newPage);
      }
    });
  });
}