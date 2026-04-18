// common_static/js/modules.js

import { version } from './version.js';

export const modules = [
  () => import(`/static/core/js/module.js?v=${version}`),
  () => import(`/static/farm/js/module.js?v=${version}`),
  () => import(`/static/crop/js/module.js?v=${version}`),
  () => import(`/static/livestock/js/module.js?v=${version}`),
  () => import(`/static/inventory/js/module.js?v=${version}`),
  () => import(`/static/harvest/js/module.js?v=${version}`),
  () => import(`/static/operations/js/module.js?v=${version}`),
  () => import(`/static/field_monitoring/js/module.js?v=${version}`),
  () => import(`/static/analytics/js/module.js?v=${version}`),
  () => import(`/static/sales/js/module.js?v=${version}`),
  () => import(`/static/approval/js/module.js?v=${version}`),
  () => import(`/static/notification/js/module.js?v=${version}`),

  () => import(`./dashboards/module.js?v=${version}`),
];

