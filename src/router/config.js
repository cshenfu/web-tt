const weatherAI_ROUTES = [
    {
        path: '/weatherAI',
        name: 'weatherAI',
        component: () => import('@/pages/weatherAI/Index.vue'),
        redirect: '/weatherAI/home',
        meta: {
            title: '气象精灵',
            activeKey: 'wind', // head选中标识
            isBeta: false
        },
        children: [{
                path: '/weatherAI/home',
                name: 'Home',
                component: () => import('@/pages/weatherAI/home/Home.vue'),
                meta: {
                    title: '首页',
                    parentActiveKey: 'wind',
                    iconActive: 'shouyexuanzhong',
                    icon: 'shouyeweixuan',
                    leftMenu: true //左侧菜单标识
                },
            },
            {
                path: '/weatherAI/project',
                name: 'project',
                component: () => import('@/pages/projectManage/windProject/Project.vue'),
                meta: {
                    title: '下载',
                    leftMenu: true,
                    iconActive: 'xiazaixuanzhong',
                    icon: 'xiazaiweixuan',
                    parentActiveKey: 'wind',
                },
            },
            {
                path: '/resourceMap',
                name: 'resourceMap',
                component: () => import('@/pages/resourceMap/ResourceMap.vue'),
                meta: {
                    title: '项目生成中',
                    parentActiveKey: 'wind',
                },
            },
            {
                path: '/windPackage',
                name: 'windPackage',
                component: () => import('@/pages/myPackage/MyPackage.vue'),
                meta: {
                    title: '服务',
                    parentActiveKey: 'wind',
                    iconActive: 'fuwuxuanzhong',
                    icon: 'fuwuweixuan',
                    leftMenu: true //左侧菜单标识
                },
            },
        ]
    },
]
export const routes = [{
        path: '/',
        name: 'layout',
        component: () => import('@/layout/Layout.vue'),
        redirect: '/wh/login',
        children: weatherAI_ROUTES
    },
    {
        path: '/wh/login',
        name: 'login',
        component: () => import('@/pages/login/Login.vue'),
    },
    {
        path: '/guide',
        name: 'guide',
        component: () => import('@/pages/guide/Guide.vue'),
    }
];