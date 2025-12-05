const OPENGING_RECORD_TABLE_LIST_CLOUMN = [
    {
        title: '开通日期',
        dataIndex: 'createTimeSelf',
    },
    {
        title: '类型',
        scopedSlots: 'payWay',
    },
    {
        title: '次数',
        scopedSlots: 'payNum',
    },
    {
        title: '期限',
        scopedSlots: 'startTimeAndEndTime',
    },
    {
        title: '备注信息',
        scopedSlots: 'remark',
    }
];
const USAGE_RECORD_TABLE_LIST_CLOUMN = [
    {
        title: '使用日期',
        dataIndex: 'createTimeSelf',
    },
    {
        title: '项目编号',
        dataIndex: 'projectCode',
    },
    {
        title: '使用触发条件',
        scopedSlots: 'remark',
        width: '50%'
    },
    {
        title: '消耗次数',
        dataIndex: 'changeNum',
    }

];
const MEMO_LIST= {
    'default':[
        {
            content:' 1、创建新项目记为消耗1次',
        },
        {
            content:'2、当调整项目场区坐标、测风塔、本期规划容量时，存在以下情况一种或多种时，均记为消耗1次',
            children: [
                '①若调整后的场区总面积与调整前总面积重合度占比比例（=重合的面积值/调整后总面积）小于70%的',
                '②测风塔只能上传1次，调整项目涉及更换或调整测风塔的',
                '③调整本期规划容量，超过原本期规划容量数值 士10% 的'
            ]
        }
    ],
    'proposal':[
        {
            content:' 1、创建新项目记为消耗1次',
        },
        {
            content:'2、当调整项目场区坐标、测风塔、本期规划容量时，存在以下情况一种或多种时，均记为消耗1次',
            children: [
                '①若调整后的场区总面积与调整前总面积重合度占比比例（=重合的面积值/调整后总面积）小于70%的',
                '②调整本期规划容量，超过原本期规划容量数值 士10% 的',
            ]
        }
    ],
    'lightDefault':[
        {
            content:' 1、创建新项目记为消耗1次',
        },
        {
            content:'2、当调整项目场区坐标、本期规划容量时，存在以下情况一种或多种时，均记为消耗1次',
            children: [
                '①若调整后的场区总面积与调整前总面积重合度占比比例（=重合的面积值/调整后总面积）小于70%的',
                '②调整本期规划容量，超过原本期规划容量数值 士10% 的',
            ]
        }
    ],
    'anemometer':[
        {
            content:' 1、创建新项目记为消耗1次'
        }
    ],
    'weatherDownload': [
        {
            content:' 1、创建下载任务成功记为消耗1次'
        }
    ]
}
export  {
    OPENGING_RECORD_TABLE_LIST_CLOUMN,
    USAGE_RECORD_TABLE_LIST_CLOUMN,
    MEMO_LIST
}