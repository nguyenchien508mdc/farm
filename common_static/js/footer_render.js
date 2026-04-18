export function renderFooter() {
  return `
  <footer class="app-footer">
    <style>
      .app-footer {
        background: linear-gradient(135deg, #1e3c72, #2a5298);
        color: #ffffff;
        padding: 3rem 0 1rem 0;
        font-family: 'Segoe UI', sans-serif;
        margin-top: 2rem;
      }

      .app-footer h5 {
        font-weight: 600;
        margin-bottom: 1rem;
        color: #ffffff;
      }

      .app-footer p,
      .app-footer a,
      .app-footer li {
        color: #d1d5db;
        font-size: 0.95rem;
      }

      .app-footer a {
        text-decoration: none;
        transition: color 0.25s ease;
      }

      .app-footer a:hover {
        color: #4fd1c5;
      }

      .app-footer .social-icons a {
        display: inline-block;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.1);
        color: #ffffff;
        text-align: center;
        line-height: 36px;
        margin-right: 0.5rem;
        transition: all 0.3s ease;
      }

      .app-footer .social-icons a:hover {
        background: #4fd1c5;
        color: #1e3c72;
        transform: translateY(-3px);
      }

      .app-footer hr {
        border-color: rgba(255, 255, 255, 0.15);
        margin: 1.5rem 0;
      }

      .footer-bottom {
        font-size: 0.9rem;
        color: #adb5bd;
      }

      .footer-bottom a {
        color: #9ca3af;
      }

      .footer-bottom a:hover {
        color: #4fd1c5;
      }

      /* Responsive */
      @media (max-width: 768px) {
        .app-footer {
          text-align: center;
        }
        .app-footer .social-icons a {
          margin: 0.25rem;
        }
      }
    </style>

    <div class="container">
      <div class="row gy-4">
        <!-- Giới thiệu -->
        <div class="col-md-4">
          <h5><i class="fa-solid fa-leaf me-2 text-success"></i>Trang Trại Xanh</h5>
          <p>Ứng dụng công nghệ cao trong nông nghiệp – mang đến sản phẩm sạch, an toàn và bền vững cho cộng đồng.</p>
          <div class="social-icons mt-3">
            <a href="#"><i class="fa-brands fa-facebook-f"></i></a>
            <a href="#"><i class="fa-brands fa-twitter"></i></a>
            <a href="#"><i class="fa-brands fa-instagram"></i></a>
            <a href="#"><i class="fa-brands fa-youtube"></i></a>
          </div>
        </div>

        <!-- Liên kết nhanh -->
        <div class="col-md-4">
          <h5>Liên kết nhanh</h5>
          <ul class="list-unstyled">
            <li><a href="/" data-link>🏠 Trang chủ</a></li>
            <li><a href="/about/" data-link>💡 Giới thiệu</a></li>
            <li><a href="/news/" data-link>📰 Tin tức</a></li>
            <li><a href="/contact/" data-link>📞 Liên hệ</a></li>
          </ul>
        </div>

        <!-- Liên hệ -->
        <div class="col-md-4">
          <h5>Liên hệ</h5>
          <ul class="list-unstyled">
            <li><i class="fa-solid fa-location-dot me-2 text-success"></i> 123 Đường Nông Thôn, Xã An Lạc, Việt Nam</li>
            <li><i class="fa-solid fa-phone me-2 text-success"></i> (0123) 456 789</li>
            <li><i class="fa-solid fa-envelope me-2 text-success"></i> info@trangtraixanh.com</li>
          </ul>
        </div>
      </div>

      <hr>

      <div class="row align-items-center">
        <div class="col-md-6 text-center text-md-start footer-bottom">
          <p class="mb-0">&copy; ${new Date().getFullYear()} Trang Trại Xanh. Tất cả các quyền được bảo lưu.</p>
        </div>
        <div class="col-md-6 text-center text-md-end footer-bottom">
          <a href="/terms/" data-link>Điều khoản sử dụng</a> |
          <a href="/privacy/" data-link>Chính sách bảo mật</a>
        </div>
      </div>
    </div>
  </footer>
  `;
}
