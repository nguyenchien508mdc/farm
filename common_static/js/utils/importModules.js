import { version } from '/static/js/version.js';

/**
 * Hàm tiện ích để import nhiều module cùng lúc và gán kết quả theo ý muốn.
 * @param {Array} modules - Danh sách các module cần import.
 */
export async function importModules(modules) {
  await Promise.all(
    modules.map(async ({ path, assign }) => {
      const fullPath = `${path}?v=${version}`;
      try {
        const module = await import(fullPath);
        assign(module);
      } catch (error) {
        console.error(`[importModules] ❌ Lỗi khi import: ${fullPath}`, error);
      }
    })
  );
}
