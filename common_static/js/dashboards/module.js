
import { version } from '../version.js';

export const dashBoardsRoutes = {
    '/dashboard/': () => import(`./dashboards.js?v=${version}`).then(d => d.initDashboard),
};