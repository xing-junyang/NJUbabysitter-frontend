import { createRouter, createWebHistory } from 'vue-router';
import DashboardView from "@/views/DashboardView.vue";

const routes = [
    {
        path: '/',
        name: 'DashboardView',
        component: DashboardView
    },
    {
        path: '/tasks',
        name: 'TasksView',
        component: () => import('@/views/TasksView.vue')
    },
    {
        path: '/datasets',
        name: 'DatasetsView',
        component: () => import('@/views/DatasetsView.vue')
    },
    {
        path: '/tasks/:taskId',
        name: 'TaskDetailsView',
        component: () => import('@/views/TaskDetailsView.vue'),
        props: {
            taskId: true
        }
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
});

router.beforeEach((to, from, next) => {
    next();
})

export default router;