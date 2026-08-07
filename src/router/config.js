const weatherAI_ROUTES = [{
    path: '/weatherAI',
    name: 'weatherAI',
    component: () => import('@/pages/weatherAI/Index.vue'),
    redirect: 'home',
    meta: {
        title: '气象精灵',
        activeKey: 'weather',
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
            leftMenu: true // 模块内进首页，隐藏侧边栏
        },
        
    }]
}]

const anemometer_ROUTES = [{
    path: '/anemometer',
    name: 'anemometer',
    component: () => import('@/pages/anemometer/Index.vue'),
    redirect: 'home',
    meta: {
        title: '测风塔分析',
        activeKey: 'anemometer',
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
            leftMenu: true // 无侧边栏
        },
    }, {
        path: '/anemometer/project/result',
        name: 'anemometerProjectResult',
        component: () => import('@/pages/projectManage/anemometerProject/resultProject/ProjectResult.vue'),
        meta: {
            title: '项目结果',
            leftMenu: true, // 有侧边栏
            iconActive: 'wodexiangmuxuanzhong',
            icon: 'wodexiangmumoren',
            parentActiveKey: 'anemometer',
        },
    }]
}]

const roadPlan_ROUTES = [{
    path: '/roadPlan',
    name: 'roadPlan',
    component: () => import('@/pages/roadPlan/Index.vue'),
    redirect: 'home',
    meta: {
        title: '测风塔分析',
        activeKey: 'roadPlan',
        isBeta: false
    },
    children: [{
        path: 'home',
        name: 'roadPlanHome',
        component: () => import('@/pages/platform/home/Home.vue'),
        meta: {
            title: '首页',
            parentActiveKey: 'roadPlan',
            iconActive: 'shouyexuanzhong1',
            icon: 'shouyeweixuan',
            leftMenu: false // 无侧边栏
        },
    }, {
        path: 'project/result',
        name: 'roadPlanProjectResult',
        component: () => import('@/pages/projectManage/roadPlanProject/ProjectResult.vue'),
        meta: {
            title: '项目结果',
            leftMenu: true, // 有侧边栏
            iconActive: 'wodexiangmuxuanzhong',
            icon: 'wodexiangmumoren',
            parentActiveKey: 'anemometer',
        },
    }]
}]

const platform_ROUTES = [
    {
        path: '/platform',
        name: 'platform',
        component: () => import('@/pages/platform/Index.vue'),
        redirect: 'home',
        meta: {
            title: '天同平台',
            activeKey: 'platform',
            isBeta: false
        },
        children: [{
                path: 'home',
                name: 'platformHome',
                component: () => import('@/pages/platform/home/Home.vue'),
                meta: {
                    title: '首页',
                    parentActiveKey: 'platform',
                    iconActive: 'shouyexuanzhong1',
                    icon: 'shouyeweixuan',
                    leftMenu: false // 全局首页，固定无侧边栏
                },
            },
            {
                path: 'windProject',
                name: 'platformWindProject',
                component: () => import('@/pages/projectManage/windProject/Project.vue'),
                meta: {
                    title: '风电',
                    leftMenu: true,
                    iconActive: 'fengdian',
                    icon: 'fengdian',
                    parentActiveKey: 'platform'
                },
            },
            {
                path: 'lightProject',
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
                path: 'weatherDownload',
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
                path: 'package',
                name: 'platformPackage',
                component: () => import('@/pages/myPackage/MyPackage.vue'),
                meta: {
                    title: '服务',
                    parentActiveKey: 'platform',
                    iconActive: 'fuwuxuanzhong1',
                    icon: 'fuwuweixuan',
                    leftMenu: true
                },
            },
            {
                path: 'reportResult',
                name: 'platformReportResult',
                component: () => import('@/pages/resultReport/ReportResultNew.vue'),
                meta: {
                    title: '项目进度',
                    parentActiveKey: 'platform',
                    iconActive: 'fuwuxuanzhong1',
                    icon: 'fuwuweixuan',
                    leftMenu: false
                },
            }
        ]
    }
]

// 计经概算路由 重点修正
const costEstimate_ROUTES = [{
    path: '/costEstimate',
    name: 'costEstimate',
    component: () => import('@/pages/costEstimate/Index.vue'),
    redirect: 'windProject',
    meta: {
        title: '计经概算',
        activeKey: 'costEstimate',
        isBeta: false
    },
    children: [
        // 菜单「首页」统一跳 /platform/home，这里路由直接指向全局首页
        {
            path: 'home',
            redirect: '/platform/home'
        },
        {
            path: 'estimateList',
            name: 'estimateList',
            component: () => import('@/pages/estimateProject/estimateList/estimateTemplateList.vue'),
            meta: {
                title: '创建',
                parentActiveKey: 'costEstimate',
                iconActive: 'fengdian',
                icon: 'fengdian',
                leftMenu: true // 有侧边栏
            },
        },
        {
            path: 'windProject',
            name: 'costEstimateProject',
            component: () => import('@/pages/estimateProject/estimateList/estimateList.vue'),
            meta: {
                title: '项目',
                parentActiveKey: 'costEstimate',
                iconActive: 'wodexiangmuxuanzhong',
                icon: 'wodexiangmumoren',
                leftMenu: true // 有侧边栏
            },
        },
        {
            path: 'costPrice',
            name: 'costEstimatePrice',
            component: () => import('@/pages/dataService/budgetManagement/windQuota/priceManagement.vue'),
            meta: {
                title: '价格',
                parentActiveKey: 'costEstimate',
                iconActive: 'xiazaixuanzhong',
                icon: 'xiazaiweixuan',
                leftMenu: true // 有侧边栏
            },
        },
        {
            path: 'quotaDetailList',
            name: 'quotaDetailList',
            component: () => import('@/pages/dataService/budgetManagement/windQuota/quotaDetailList.vue'),
            meta: {
                title: '价格',
                parentActiveKey: 'costEstimate',
                iconActive: 'xiazaixuanzhong',
                icon: 'xiazaiweixuan',
                leftMenu: true // 有侧边栏
            },
        },
        {
            path: 'windQuotaList',
            name: 'windQuotaList',
            component: () => import('@/pages/dataService/budgetManagement/windQuota/windQuotaList.vue'),
            meta: {
                title: '价格',
                parentActiveKey: 'costEstimate',
                iconActive: 'xiazaixuanzhong',
                icon: 'xiazaiweixuan',
                leftMenu: true // 有侧边栏
            },
        },
        {
            path: 'feeStandard',
            name: 'feeStandard',
            component: () => import('@/pages/dataService/budgetManagement/windQuota/index.vue'),
            meta: {
                title: '价格',
                parentActiveKey: 'costEstimate',
                iconActive: 'xiazaixuanzhong',
                icon: 'xiazaiweixuan',
                leftMenu: true // 有侧边栏
            },
        },
        {
            path: 'package',
            name: 'costEstimatePackage',
            component: () => import('@/pages/myPackage/MyPackage.vue'),
            meta: {
                title: '服务',
                parentActiveKey: 'costEstimate',
                iconActive: 'fuwuxuanzhong1',
                icon: 'fuwuweixuan',
                leftMenu: true // 有侧边栏
            },
        },
        {
            path: 'set',
            name: 'costEstimateSet',
            component: () => import('@/pages/estimateProject/estimateList/index2.vue'),
            meta: {
                title: '模版设置',
                parentActiveKey: 'costEstimate',
                leftMenu: true,          // true → Layout 显示侧边栏
                leftActive: '/costEstimate/windProject',  // 高亮"项目"图标
            },
        },
        // ========== 新增【新预览子路由】==========
        {
            path: 'newTemplatePreview',
            name: 'newTemplatePreview',
            component: () => import('@/pages/estimateProject/templatePreview/NewTemplatePreview.vue'),
            meta: {
                title: '新项目预览',
                parentActiveKey: 'costEstimate',
                leftMenu: true,
                // 强制侧边栏高亮【项目】菜单
                leftActive: '/costEstimate/windProject'
            },
        },
        {
            path: '/windQuota/fee/list',
            name: 'feeManagementList',
            component: () => import('@/pages/dataService/budgetManagement/windQuota/feeManagementList.vue'),
            meta: {
                title: '价格',
                parentActiveKey: 'costEstimate',
                iconActive: 'fuwuxuanzhong1',
                icon: 'fuwuweixuan',
                leftMenu: true // 有侧边栏
            }
        },
    ]
}]

// 财务评价分析路由
const financeEval_ROUTES = [{
    path: '/financeEval',
    name: 'financeEval',
    component: () => import('@/pages/financeEval/Index.vue'),
    redirect: 'windProject',   // 默认进项目页
    meta: {
        title: '财务评价',
        activeKey: 'financeEval',
        isBeta: false
    },
    children: [
        {
            path: 'home',
            redirect: '/platform/home'
        },
        {
            path: 'create',
            name: 'financeEvalCreate',
            component: () => import('@/pages/financeEval/create/Create.vue'),
            meta: {
                title: '创建',
                parentActiveKey: 'financeEval',
                iconActive: 'fengdian',
                icon: 'fengdian',
                leftMenu: true
            },
        },
        {
            path: 'windProject',
            name: 'financeEvalProject',
            component: () => import('@/pages/financeEval/project/Project.vue'),
            meta: {
                title: '项目',
                parentActiveKey: 'financeEval',
                iconActive: 'wodexiangmuxuanzhong',
                icon: 'wodexiangmumoren',
                leftMenu: true
            },
        },
        {
            path: 'package',
            name: 'financeEvalPackage',
            component: () => import('@/pages/myPackage/MyPackage.vue'),
            meta: {
                title: '服务',
                parentActiveKey: 'financeEval',
                iconActive: 'fuwuxuanzhong1',
                icon: 'fuwuweixuan',
                leftMenu: true
            },
        },
        {
            path: 'preview',
            name: 'financeEvalPreview',
            component: () => import('@/pages/financeEval/preview/FinancePreview.vue'),
            meta: {
                title: '项目预览',
                parentActiveKey: 'financeEval',
                leftMenu: true,                          // 保留侧边栏
                leftActive: '/financeEval/windProject',  // 侧边栏高亮「项目」
            },
        },
    ]
}]



export const routes = [{
        path: '/',
        name: 'layout',
        component: () => import('@/layout/Layout.vue'),
        redirect: '/platform/home',
        meta: {
            title: '天同平台',
            activeKey: 'wind',
        },
        children: [ 
            ...weatherAI_ROUTES, 
            ...anemometer_ROUTES, 
            ...roadPlan_ROUTES, 
            ...platform_ROUTES,
            ...costEstimate_ROUTES,
            ...financeEval_ROUTES  
        ]
    },
    {
        path: '/wh/login',
        name: 'login',
        component: () => import('@/pages/login/Login.vue'),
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
        path: '/costEstimate/templatePreview',
        name: 'templatePreview',
        component: () => import('@/pages/estimateProject/templatePreview/TemplatePreview.vue'),
        meta: {
            title: '模版预览',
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
    {
        path: '/:pathMatch(.*)*',
        redirect: '/platform/home'
    }
];