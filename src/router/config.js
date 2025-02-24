import createProject from '@/pages/weatherAI/home/createProject.vue';
import createAutoProject from '@/pages/weatherAI/home/createAutoProject.vue';
import createProposalProject from '@/pages/weatherAI/home/createProposalProject.vue';

import createLightProject from '@/pages/photovoltaicAI/home/createProject.vue';
const weatherAI_ROUTES = [
    {
        path: '/weatherAI',
        name: 'weatherAI',
        component: () => import('@/pages/weatherAI/Index.vue'),
        redirect: '/weatherAI/home',
        meta: {
            title: '风范AI',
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
                path: '/weatherAI/create',
                name: 'createProject',
                // component: () => import('@/pages/weatherAI/home/createProject.vue'),
                component: createProject,
                meta: {
                    title: '创建一键可研项目',
                    isShowLeftMenu: 'no', // 是否展示左侧菜单
                    parentActiveKey: 'wind',
                },
            },
            {
                path: '/weatherAI/createAuto',
                name: 'createAutoProject',
                // component: () => import('@/pages/weatherAI/home/createAutoProject.vue'),
                component: createAutoProject,
                meta: {
                    title: '创建AI找风资源项目',
                    isShowLeftMenu: 'no', // 是否展示左侧菜单
                    parentActiveKey: 'wind',
                },
            },
            {
                path: '/weatherAI/createProposal',
                name: 'createProposalProject',
                // component: () => import('@/pages/weatherAI/home/createAutoProject.vue'),
                component: createProposalProject,
                meta: {
                    title: '创建风电项目建议书',
                    isShowLeftMenu: 'no', // 是否展示左侧菜单
                    parentActiveKey: 'wind',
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
            // {
            //     path: '/weatherAI/draft',
            //     name: 'draftLists',
            //     component: () => import('@/pages/projectManage/windProject/draftProject/DraftList.vue'),
            //     meta: {
            //         title: '草稿',
            //         leftMenu: true,
            //         iconActive: 'xiangmucaogaoxuanzhong',
            //         icon: 'xiangmucaogaomoren',
            //         parentActiveKey: 'wind',
            //     },
            // },
            {
                path: '/weatherAI/historical',
                name: 'historicalVersion',
                component: () => import('@/pages/projectManage/windProject/historyList/HistoricalVersion.vue'),
                meta: {
                    title: '一键可研历史版本',
                    leftActive: '/weatherAI/project',
                    parentActiveKey: 'wind',
                },
            },
            {
                path: '/autoHistorical',
                name: 'autoHistoricalVersion',
                component: () => import('@/pages/projectManage/windProject/historyList/AutoHistoricalVersion.vue'),
                meta: {
                    title: 'AI找风资源历史版本',
                    leftActive: '/weatherAI/project',
                    parentActiveKey: 'wind',
                },
            },
            {
                path: '/proposalHistorical',
                name: 'proposalHistoricalVersion',
                component: () => import('@/pages/projectManage/windProject/historyList/ProposalVersion.vue'),
                meta: {
                    title: '项目建议书历史版本',
                    leftActive: '/weatherAI/project',
                    parentActiveKey: 'wind',
                },
            },
            {
                path: '/weatherAI/reportResult',
                name: 'reportResult',
                component: () => import('@/pages/resultReport/ReportResult.vue'),
                meta: {
                    title: '项目结果页',
                    leftActive: '/weatherAI/project',
                    parentActiveKey: 'wind',
                },
            },
            {
                path: '/autoResult',
                name: 'autoResult',
                component: () => import('@/pages/resultReport/AutoResult.vue'),
                meta: {
                    title: 'AI找风资源项目结果页',
                    leftActive: '/weatherAI/project',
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
const PHOTOVOLTAICAI_ROUTES = [
    {
        path: '/light',
        name: 'lightHome',
        component: () => import('@/pages/photovoltaicAI/Index.vue'),
        redirect: '/light/home',
        meta: {
            title: '光御AI',
            activeKey: 'light',
        },
        children: [{
            path: '/light/home',
            name: 'lightHome',
            component: () => import('@/pages/photovoltaicAI/home/Home.vue'),
            meta: {
                title: '首页',
                parentActiveKey: 'light',
                iconActive: 'shouyexuanzhong',
                icon: 'shouyemoren',
                leftMenu: true, //左侧菜单标识
                iconIsLight: true
            },
        },
        {
            path: '/light/create',
            name: 'pvCreateProject',
            // component: () => import('@/pages/weatherAI/home/createProject.vue'),
            component: createLightProject,
            meta: {
                title: '创建一键可研项目',
                isShowLeftMenu: 'no', // 是否展示左侧菜单
                parentActiveKey: 'light',
            },
        },
        {
            path: '/light/project',
            name: 'pvProject',
            component: () => import('@/pages/projectManage/lightProject/Project.vue'),
            meta: {
                title: '项目',
                leftMenu: true,
                iconActive: 'wodexiangmuxuanzhong',
                icon: 'wodexiangmumoren',
                parentActiveKey: 'light',
                iconIsLight: true
            },
        },
        {
            path: '/light/draft',
            name: 'pvDraftLists',
            component: () => import('@/pages/projectManage/lightProject/draftProject/DraftList.vue'),
            meta: {
                title: '草稿',
                leftMenu: true,
                iconActive: 'xiangmucaogaoxuanzhong',
                icon: 'xiangmucaogaomoren',
                parentActiveKey: 'light',
                iconIsLight: true
            },
        },
        {
            path: '/light/historical',
            name: 'lightHistoricalVersion',
            component: () => import('@/pages/projectManage/lightProject/historyList/LightHistoricalVersion.vue'),
            meta: {
                title: '一键可研历史版本',
                leftActive: '/light/project',
                parentActiveKey: 'light',
            },
        },
        {
            path: '/light/reportResult',
            name: 'pvReportResult',
            component: () => import('@/pages/resultReport/ReportLightResult.vue'),
            meta: {
                title: '项目结果页',
                leftActive: '/light/project',
                parentActiveKey: 'light',
            },
        },
        {
            path: '/light/reportResultNew',
            name: 'reportResultNew',
            component: () => import('@/pages/resultReport/ReportResultNew.vue'),
            meta: {
                title: '项目结果页',
                parentActiveKey: 'light',
            },
        },
        {
            path: '/resourceMap',
            name: 'resourceMap',
            component: () => import('@/pages/resourceMap/ResourceMap.vue'),
            meta: {
                title: '项目生成中',
                parentActiveKey: 'light',
            },
        },
        {
            path: '/pvPackage',
            name: 'pvPackage',
            component: () => import('@/pages/myPackage/MyPackage.vue'),
            meta: {
                title: '服务',
                parentActiveKey: 'light',
                iconActive: 'fuwuxuanzhong',
                icon: 'fuwumoren',
                leftMenu: true, //左侧菜单标识
                iconIsLight: true
            },
        },
    ]
    }
]
// 根据环境变量切换路由
let  routesResult= []
if(process.env.PACK_NAME){
    routesResult =  process.env.PACK_NAME === 'weatherAI'? weatherAI_ROUTES : PHOTOVOLTAICAI_ROUTES;
}else {
    routesResult = [...weatherAI_ROUTES,...PHOTOVOLTAICAI_ROUTES];
}
export const routes = [{
        path: '/',
        name: 'layout',
        component: () => import('@/layout/Layout.vue'),
        redirect: '/wh/login',
        children: routesResult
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
        path: '/autoMapResult',
        name: 'autoMapResult',
        component: () => import('@/pages/projectResult/TdMapResult.vue'),
        meta: {
            title: 'AI找风资源项目地图结果页',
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
    }
];