const fileIconList = {
  'ppt': 'ppt',
  'pdf': 'pdf',
  'txt': 'txt',
  'docx': 'doc',
  'doc': 'doc',
  'xls': 'exc',
  'xlsx': 'exc',
  'zip': 'txt',
  'rar': 'txt',
  'kml': 'txt',
  'kmz': 'txt',
  'ovkml': 'txt'
}
// 阿里云--地址
const ossClientInfo = {
  'region': $config_oss[process.env.NODE_ENV]['region'],
  'bucketname': $config_oss[process.env.NODE_ENV]['bucketname'],
}
// 校验套餐 1.一键可研 2AI找风资源 3项目建议书
const PACKAGE_TYPE = {
  'default': 1,
  'distributedDefault': 4,
  'auto': 2,
  'proposal': 3,
  'lightDefault': 10,
}
const PACKAGE_TYPE_TT = {
  'anemometer': 101,
  'light': 1020000,
  'weather': 103,
  'ERA5Download': 1200000,
  'weatherDownload': 120,
  'roadPlan': 101,
  'financeEval': 105,
   // 新增计经概算验证套餐
   'costEstimate': 102
}
const PACKAGE_TYPE_TT_LISTNAME = {
  'anemometer': 'AI测风塔分析',
  'weatherDownload': '气象精灵',
  'roadPlan': 'AI道路规划'
}
const PACKAGE_TYPE_TT_LEFTMENU = {
  'anemometer': [{
    path: '/platform/home',
    meta: {
      title: '首页',
      parentActiveKey: 'anemometer',
      iconActive: 'shouyexuanzhong1',
      icon: 'shouyeweixuan',
      leftMenu: true //左侧菜单标识
    },
  }, {
    path: '/anemometer/home',
    meta: {
      title: '创建',
      parentActiveKey: 'anemometer',
      iconActive: 'fengdian',
      icon: 'fengdian',
      leftMenu: true, //左侧菜单标识
      isNeedCheckValidity: 'anemometer'
    },
  }, {
    path: '/platform/windProject',
    meta: {
      title: '项目',
      parentActiveKey: 'anemometer',
      iconActive: 'wodexiangmuxuanzhong',
      icon: 'wodexiangmumoren',
      leftMenu: true, //左侧菜单标识
    },
  }, {
    path: '/platform/package',
    meta: {
      title: '服务',
      parentActiveKey: 'anemometer',
      iconActive: 'fuwuxuanzhong1',
      icon: 'fuwuweixuan',
      leftMenu: true, //左侧菜单标识
    },
  }],
  'weatherDownload': [{
    path: '/platform/home',
    meta: {
      title: '首页',
      parentActiveKey: 'weatherDownload',
      iconActive: 'shouyexuanzhong1',
      icon: 'shouyeweixuan',
      leftMenu: true //左侧菜单标识
    },
  }, {
    path: '/weatherAI/home',
    meta: {
      title: '查询',
      parentActiveKey: 'weatherDownload',
      iconActive: 'fengdian',
      icon: 'fengdian',
      leftMenu: true, //左侧菜单标识
    },
  }, {
    path: '/platform/weatherDownload',
    meta: {
      title: '下载',
      parentActiveKey: 'weatherDownload',
      iconActive: 'xiazaixuanzhong',
      icon: 'xiazaiweixuan',
      leftMenu: true, //左侧菜单标识
    },
  }, {
    path: '/platform/package',
    meta: {
      title: '服务',
      parentActiveKey: 'weatherDownload',
      iconActive: 'fuwuxuanzhong1',
      icon: 'fuwuweixuan',
      leftMenu: true, //左侧菜单标识
    },
  }],
  'roadPlan': [{
    path: '/platform/home',
    meta: {
      title: '首页',
      parentActiveKey: 'roadPlan',
      iconActive: 'shouyexuanzhong1',
      icon: 'shouyeweixuan',
      leftMenu: true //左侧菜单标识
    },
  }, {
    path: '/roadPlan/home',
    meta: {
      title: '创建',
      parentActiveKey: 'roadPlan',
      iconActive: 'fengdian',
      icon: 'fengdian',
      leftMenu: true, //左侧菜单标识
    },
  }, {
    path: '/platform/windProject',
    meta: {
      title: '项目',
      parentActiveKey: 'roadPlan',
      iconActive: 'wodexiangmuxuanzhong',
      icon: 'wodexiangmumoren',
      leftMenu: true, //左侧菜单标识
    },
  }, {
    path: '/platform/package',
    meta: {
      title: '服务',
      parentActiveKey: 'roadPlan',
      iconActive: 'fuwuxuanzhong1',
      icon: 'fuwuweixuan',
      leftMenu: true, //左侧菜单标识
    },
  }],
  // 计经概算
  // 在 PACKAGE_TYPE_TT_LEFTMENU 对象里追加下面这段
  'costEstimate': [
    {
      path: '/costEstimate/home',
      meta: {
        title: '首页',
        parentActiveKey: 'costEstimate',
        iconActive: 'shouyexuanzhong1',
        icon: 'shouyeweixuan',
        leftMenu: true
      },
    },
    {
      path: '/costEstimate/estimateList',
      meta: {
        title: '创建',
        parentActiveKey: 'costEstimate',
        iconActive: 'fengdian',
        icon: 'fengdian',
        leftMenu: true,
        // isNeedCheckValidity: 'costEstimate'
      },
    },
    {
      path: '/costEstimate/windProject',
      meta: {
        title: '项目',
        parentActiveKey: 'costEstimate',
        iconActive: 'wodexiangmuxuanzhong',
        icon: 'wodexiangmumoren',
        leftMenu: true,
      },
    },
    {
      path: '/costEstimate/costPrice',
      meta: {
        title: '价格',
        parentActiveKey: 'costEstimate',
        iconActive: 'xiazaixuanzhong',
        icon: 'xiazaiweixuan',
        leftMenu: true,
      },
    },
    {
      path: '/costEstimate/package',
      meta: {
        title: '服务',
        parentActiveKey: 'costEstimate',
        iconActive: 'fuwuxuanzhong1',
        icon: 'fuwuweixuan',
        leftMenu: true,
      },
    }
  ],
    // 财务评价分析
    'financeEval': [
      {
        path: '/platform/home',
        meta: {
          title: '首页',
          parentActiveKey: 'financeEval',
          iconActive: 'shouyexuanzhong1',
          icon: 'shouyeweixuan',
          leftMenu: true
        },
      },
      {
        path: '/financeEval/create',
        meta: {
          title: '创建',
          parentActiveKey: 'financeEval',
          iconActive: 'fengdian',
          icon: 'fengdian',
          leftMenu: true,
        },
      },
      {
        path: '/financeEval/windProject',
        meta: {
          title: '项目',
          parentActiveKey: 'financeEval',
          iconActive: 'wodexiangmuxuanzhong',
          icon: 'wodexiangmumoren',
          leftMenu: true,
        },
      },
      {
        path: '/platform/package',
        meta: {
          title: '服务',
          parentActiveKey: 'financeEval',
          iconActive: 'fuwuxuanzhong1',
          icon: 'fuwuweixuan',
          leftMenu: true,
        },
      }
    ],
}
// 天地图Key
const tdKey = $config_tdKey;
const tdKeyList = ['73d12bf9ba3a754d082c3187012ae118', '145553950507d4901480f35f5ac6a065', '36adcd56a8cb23122ff2520713f0f18e', '5cad10a5ae112431c3d770ee2e13a05a', 'e186208af1ae3acf512d8e879c1b9609', '54bfd8cf9e0266857d0a77795e271d2e', '72f40b2d9e072090fc8e87fb391837de']
const dogKey = 1;
// 机密狗配置环境文件
const configurationPath = {
  1: 'https://whln-prod-public.oss-cn-beijing.aliyuncs.com/configuration/%E8%BF%90%E8%A1%8C%E7%A8%8B%E5%BA%8F%28x86%29.rar',
  2: 'https://whln-prod-public.oss-cn-beijing.aliyuncs.com/configuration/%E8%BF%90%E8%A1%8C%E7%A8%8B%E5%BA%8F%28x64%29.rar',
  3: 'https://whln-prod-public.oss-cn-beijing.aliyuncs.com/configuration/%E8%BF%90%E8%A1%8C%E7%A8%8B%E5%BA%8F%28x64%29.rar'
}
const templatePath = {
  // 场区点位模板
  point: 'https://whln-prod-public.oss-cn-beijing.aliyuncs.com/template/%E5%9C%BA%E5%8C%BA%E5%9D%90%E6%A0%87%E6%A8%A1%E6%9D%BF.xlsx',
  // 风机点位模板
  fan: 'https://whln-prod-public.oss-cn-beijing.aliyuncs.com/template/%E9%A3%8E%E6%9C%BA%E5%9D%90%E6%A0%87%E6%A8%A1%E6%9D%BF.xlsx',
  // 升压站、开关站点位模板
  boosterStation: 'https://whln-prod-public.oss-cn-beijing.aliyuncs.com/template/%E5%8D%87%E5%8E%8B%E7%AB%99%28%E5%BC%80%E5%85%B3%E7%AB%99%29%E5%9D%90%E6%A0%87%E6%A8%A1%E6%9D%BF.xlsx',
  // 气象数据导入模板
  weather: 'https://whln-prod-public.oss-cn-beijing.aliyuncs.com/template/%E6%B0%94%E8%B1%A1%E6%95%B0%E6%8D%AE%E5%AF%BC%E5%85%A5%E6%A8%A1%E6%9D%BF.xlsx',
  // 中尺度数据模板
  windMesoscale: 'https://whln-prod-public.oss-cn-beijing.aliyuncs.com/template/%E4%B8%AD%E5%B0%BA%E5%BA%A6%E6%95%B0%E6%8D%AE%E6%A8%A1%E6%9D%BF.txt',
  // 测风塔导入模板
  anemometerTower: 'https://whln-prod-public.oss-cn-beijing.aliyuncs.com/template/%E6%B5%8B%E9%A3%8E%E5%A1%94%E5%AF%BC%E5%85%A5%E6%A8%A1%E6%9D%BF.csv',
}
// 用户操作指南文件
const guideReportPath = 'https://whln-prod-public.oss-cn-beijing.aliyuncs.com/configuration/%E4%B8%80%E9%94%AE%E9%A3%8E%E7%94%B5%E5%8F%AF%E7%A0%94%E4%BA%A7%E5%93%81%E6%93%8D%E4%BD%9C%E8%AF%B4%E6%98%8E%E6%89%8B%E5%86%8C.pdf';
// pdfview插件配置文件
const pdfViewConfigurationPath = 'https://whln-prod-public.oss-cn-beijing.aliyuncs.com/configuration/viewer.properties';
// 天机平台地址配置
const TJPlatform = {
  wind: {
    development: 'https://testr.wh-ge.com/styleAI/home',
    test: 'https://testr.wh-ge.com/styleAI/home',
    production: 'https://tj.wh-ge.com/styleAI/home'
  },
  light: {
    development: 'https://testr.wh-ge.com/light/home',
    test: 'https://testr.wh-ge.com/wh/light/home',
    production: 'https://tj.wh-ge.com/light/home'
  }
}
const TFPlatform = {
  development: 'https://t-tf.wh-ge.com/platform/home',
  test: 'https://t-tf.wh-ge.com/platform/home',
  production: 'https://tf.wh-ge.com/platform/home'
}

// 天梁平台地址配置
const TLPlatform = {
  development: 'https://t-tl.wh-ge.com/projectOverview',
  test:        'https://t-tl.wh-ge.com/projectOverview',
  production:  'https://tl.wh-ge.com/projectOverview',
};
export {
  fileIconList,
  dogKey,
  configurationPath,
  templatePath,
  guideReportPath,
  pdfViewConfigurationPath,
  PACKAGE_TYPE,
  tdKey,
  TJPlatform,
  PACKAGE_TYPE_TT,
  tdKeyList,
  ossClientInfo,
  PACKAGE_TYPE_TT_LEFTMENU,
  PACKAGE_TYPE_TT_LISTNAME,
  TFPlatform,
  TLPlatform
}