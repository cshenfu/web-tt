// router/router.js
import { createRouter, createWebHistory } from 'vue-router';
import { routes } from '@/router/config';
import axios from 'axios';

const routers = createRouter({
    history: createWebHistory('/'),
    routes,
});

// 不需要登录就能访问的白名单
const WHITE_LIST = ['/wh/login', '/guide'];

// 获取 token（按你项目实际存储方式改）
const getToken = () => {
    return localStorage.getItem('accessToken') || sessionStorage.getItem('accessToken') || '';
};

routers.beforeEach(async (to, from, next) => {
    const token = getToken();

    // 1. 已登录还去登录页 → 直接回首页
    if (token && to.path === '/wh/login') {
        return next('/platform/home');
    }

    // 2. 白名单直接放行
    if (WHITE_LIST.includes(to.path)) {
        return next();
    }

    // 3. 没 token → 跳登录页，并带上 redirect
    if (!token) {
        return next({
            path: '/wh/login',
            query: { redirect: to.fullPath },
        });
    }

    // 4. 有 token，做版本检测（可选）
    // await versionCheck(to);

    next();
});

export default routers;