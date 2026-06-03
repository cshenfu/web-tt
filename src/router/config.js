const weatherAI_ROUTES = [{
    path: '/weatherAI',
    name: 'weatherAI',
    component: () => import('@/pages/weatherAI/Index.vue'),
    redirect: '/weatherAI/home',
    meta: {
        title: '气象精灵',
        activeKey: 'weather', // head选中标识
        isBeta: false
    },
    children: [{
            path: '/weatherAI/home',
            name: 'weatherHome',
            component: () => import('@/pages/weatherAI/home/Home.vue'),
            meta: {
                title: '首页',
                parentActiveKey: 'weather',
                iconActive: 'shouyexuanzhong1',
                icon: 'shouyeweixuan',
                leftMenu: true //左侧菜单标识
            },
        }
    ]
}]
const anemometer_ROUTES = [{
    path: '/anemometer',
    name: 'anemometer',
    component: () => import('@/pages/anemometer/Index.vue'),
    redirect: '/anemometer/home',
    meta: {
        title: '测风塔分析',
        activeKey: 'anemometer', // head选中标识
        isBeta: false
    },
    children: [{
            path: '/anemometer/home',
            name: 'anemometerHome',
            component: () => import('@/pages/anemometer/home/Home.vue'),
            meta: {
                title: '首页',
                parentActiveKey: 'anemometer',
                iconActive: 'shouyexuanzhong1',
                icon: 'shouyeweixuan',
                leftMenu: true //左侧菜单标识
            },
        },
        {
            path: '/anemometer/project/result',
            name: 'anemometerProjectResult',
            component: () => import('@/pages/projectManage/anemometerProject/resultProject/ProjectResult.vue'),
            meta: {
                title: '项目结果',
                leftMenu: false,
                iconActive: 'wodexiangmuxuanzhong',
                icon: 'wodexiangmumoren',
                parentActiveKey: 'anemometer',
            },
        },
    ]
}]
const roadPlan_ROUTES = [{
    path: '/roadPlan',
    name: 'roadPlan',
    component: () => import('@/pages/roadPlan/Index.vue'),
    redirect: '/roadPlan/home',
    meta: {
        title: '测风塔分析',
        activeKey: 'roadPlan', // head选中标识
        isBeta: false
    },
    children: [{
            path: '/roadPlan/home',
            name: 'roadPlanHome',
            component: () => import('@/pages/roadPlan/home/Home.vue'),
            meta: {
                title: '首页',
                parentActiveKey: 'roadPlan',
                iconActive: 'shouyexuanzhong1',
                icon: 'shouyeweixuan',
                leftMenu: true //左侧菜单标识
            },
        },
        {
            path: '/roadPlan/project/result',
            name: 'roadPlanProjectResult',
            component: () => import('@/pages/projectManage/roadPlanProject/ProjectResult.vue'),
            meta: {
                title: '项目结果',
                leftMenu: false,
                iconActive: 'wodexiangmuxuanzhong',
                icon: 'wodexiangmumoren',
                parentActiveKey: 'anemometer',
            },
        },
    ]
}]
const platform_ROUTES = [
    {
        path: '/platform',
        name: 'platform',
        component: () => import('@/pages/platform/Index.vue'),
        redirect: '/platform/home',
        meta: {
            title: '天同平台',
            activeKey: 'platform', // head选中标识
            isBeta: false
        },
        children: [{
                path: '/platform/home',
                name: 'platformHome',
                component: () => import('@/pages/platform/home/Home.vue'),
                meta: {
                    title: '首页',
                    parentActiveKey: 'platform',
                    iconActive: 'shouyexuanzhong1',
                    icon: 'shouyeweixuan',
                    leftMenu: false //左侧菜单标识
                },
            },
            {
                path: '/platform/windProject',
                name: 'platformWindProject',
                component: () => import('@/pages/projectManage/windProject/Project.vue'),
                meta: {
                    title: '风电',
                    leftMenu: true,
                    iconActive: 'fengdian',
                    icon: 'fengdian',
                    parentActiveKey: 'platform',
                    leftMenu: true,
                },
            },
            {
                path: '/platform/lightProject',
                name: 'platformLightProject',
                component: () => import('@/pages/projectManage/lightProject/Project.vue'),
                meta: {
                    title: '光伏',
                    leftMenu: true,
                    iconActive: 'guangfu',
                    icon: 'guangfu',
                    parentActiveKey: 'platform',
                },
            },
            {
                path: '/platform/weatherDownload',
                name: 'platformDownload',
                component: () => import('@/pages/projectManage/weatherProject/Project.vue'),
                meta: {
                    title: '气象',
                    leftMenu: true,
                    iconActive: 'xiazaixuanzhong',
                    icon: 'xiazaiweixuan',
                    parentActiveKey: 'platform',
                },
            },
            {
                path: '/platform/package',
                name: 'platformPackage',
                component: () => import('@/pages/myPackage/MyPackage.vue'),
                meta: {
                    title: '服务',
                    parentActiveKey: 'platform',
                    iconActive: 'fuwuxuanzhong1',
                    icon: 'fuwuweixuan',
                    leftMenu: true //左侧菜单标识
                },
            },
            {
                path: '/platform/reportResult',
                name: 'platformReportResult',
                component: () => import('@/pages/resultReport/ReportResultNew.vue'),
                meta: {
                    title: '项目进度',
                    parentActiveKey: 'platform',
                    iconActive: 'fuwuxuanzhong1',
                    icon: 'fuwuweixuan',
                    leftMenu: false //左侧菜单标识
                },
            }
        ]
    }
]
export const routes = [{
        path: '/',
        name: 'layout',
        component: () => import('@/layout/Layout.vue'),
        redirect: '/wh/login',
        meta: {
            title: '天同平台',
            activeKey: 'wind', // head选中标识
        },
        children: [ ...weatherAI_ROUTES, ...anemometer_ROUTES, ...roadPlan_ROUTES, ...platform_ROUTES]
    },
    {
        path: '/tianliang',
        name: 'pointcloud',
        component: () => import('@/pages/tianliang/index.vue'),
        meta: {
            title: 'tianlaing',
            leftMenu: false,
        },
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
    },
    {
        path: '/pdfPreview',
        name: 'pdfPreview',
        component: () => import('@/pages/pdfPreview/pdfPreview.vue'),
        meta: {
            title: '项目预览',
        },
    },
    {
        path: '/wordPreview',
        name: 'wordPreview',
        component: () => import('@/pages/wordPreview/wordPreview.vue'),
        meta: {
            title: '项目预览',
        },
    },
];