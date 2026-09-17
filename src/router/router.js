import { createRouter, createWebHistory } from 'vue-router';
import { routes } from '@/router/config';

const routers = createRouter({
    history: createWebHistory('/'),
    routes,
});

// 完全免登录白名单
const WHITE_LIST = ['/wh/login', '/guide'];

// 带参放行：「路径 + 必填 query 字段」同时匹配才放行
const PASS_THROUGH = [
    // 天同调整概算（天机跳过来）
    { path: '/costEstimate/set', required: ['id', 'fromType'] },
    // 天同调整财务（天机跳过来）
    { path: '/financeEval/create', required: ['projectId', 'fromType'] },
    // 平台首页（弱安全，可选；如不需要可删）
    { path: '/platform/home', required: ['origin'] },
];

const getToken = () => {
    return (
        localStorage.getItem('accessToken') ||
        sessionStorage.getItem('accessToken') ||
        ''
    );
};

const matchPassThrough = (to) => {
    return PASS_THROUGH.find((rule) => {
        if (rule.path !== to.path) return false;
        return rule.required.every((key) => {
            const val = to.query[key];
            return val !== undefined && val !== null && val !== '';
        });
    });
};

routers.beforeEach(async (to, from, next) => {
    // 1. 已登录访问登录页 → 回首页
    if (getToken() && to.path === '/wh/login') {
        return next('/platform/home');
    }

    // 2. 完全白名单直接放行
    if (WHITE_LIST.includes(to.path)) {
        return next();
    }

    // 3. 带参放行
    if (matchPassThrough(to)) {
        console.log('[天同守卫] 命中放行规则:', to.path, to.query);
        return next();
    }

    // 4. 没 token → 跳登录页
    if (!getToken()) {
        return next({
            path: '/wh/login',
            query: { redirect: to.fullPath },
        });
    }

    // 5. 有 token，放行
    next();
});

export default routers;