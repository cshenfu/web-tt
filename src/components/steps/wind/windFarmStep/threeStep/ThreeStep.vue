<template>
    <div class="three-component" v-loading="[formLoading, true]">
        <div class="illustrate">
            <iconpark-icon class="illustrate-icon" :size="16" name="jinggao"></iconpark-icon>
            <span
                >说明：系统提供以下费用项的默认值，您可根据公司项目进行相关费用的单价调整，也可不进行调整</span
            >
        </div>
        <EditTable
            ref="editTableRef"
            :columns="columns"
            :dataSource="dataSource.filter((ele) => ele.show == null || ele.show)"
            :showMoreTemplate="true"
        ></EditTable>
        <div class="handle-submit-group">
            <a-button
                v-if="route.query.type !== 'edit'"
                v-softDog="{
                    callback: onBeforeSubmitForm,
                    params: 1,
                    packageType: publicDataStore.createProjectMode == 1 ? PACKAGE_TYPE.default : PACKAGE_TYPE.distributedDefault,
                }"
                >保存草稿</a-button
            >
            <a-button
                class="step-next"
                v-softDog="{
                    callback: onBeforeSubmitForm,
                    params: 2,
                    packageType: publicDataStore.createProjectMode == 1 ? PACKAGE_TYPE.default : PACKAGE_TYPE.distributedDefault,
                }"
                >一键生成报告</a-button
            >
        </div>
        <projectPackage
            :TipsDialogVisible="TipsDialogVisible"
            :messageType="messageType"
            @changeShowKey="TipsDialogVisible = false"
        ></projectPackage>
    </div>
</template>
<script setup>
    import { ref, reactive, onMounted, onUnmounted, h, nextTick } from 'vue';
    import { useRoute, useRouter } from 'vue-router';
    import EditTable from '@/components/editTable/EditTable.vue';
    import {
        getThreeStepParam,
        getUserThreeStepParam,
        submitThreeStepParam, // 获取第三步骤默认值
        getThreeStepDynamicParam, // 获取第三步骤动态参数
    } from '@/api/modules/wind/threeStep';
    import {
        saveFormData,
        updateFormData,
        selectProjectInfoById,
    } from '@/api/modules/wind/firstStep';
    import { checkAdjustProjectIsDeductTimes } from '@/api/modules/project';
    import { message } from 'ant-design-vue';
    import eventBus from '@/utils/eventBus';
    import projectPackage from '@/components/projectPackage/projectPackage.vue';
    import { checkPackageEffective } from '@/api/modules/reportIndex.js';
    import { PACKAGE_TYPE } from '@/assets/js/static.js';
    import { Modal } from 'ant-design-vue';
    import usePublicDataStore from '@/pinia/modules/public.js';
    const publicDataStore = usePublicDataStore();
    const editTableRef = ref(null);
    // 提交loading
    const formLoading = ref(false);
    const route = useRoute();
    const router = useRouter();
    const TipsDialogVisible = ref(false);
    const messageType = ref(1);
    // 数据源常量
    const dataSource = ref([
        {
            name: '风机单价',
            dataIndex: 'windTurbineUnitPrice',
            unit: '元/kW',
            default: publicDataStore.createProjectMode == 2 ? 1500 : 1300, // 1是集中式 2是分散式,
            price: null,
            min: 1000,
            max: 2000,
            type: '设备相关',
            codeNum: publicDataStore.createProjectMode == 2 ? '000007' : '000005'
        },
        {
            name: '塔筒单价',
            dataIndex: 'towerBarrelUnitPrice',
            unit: '元/t',
            default: publicDataStore.createProjectMode == 2 ? 11000 : 8500,
            price: null,
            min: 5000,
            max: 15000,
            type: '设备相关',
            codeNum: publicDataStore.createProjectMode == 2 ? '000008' : '000006'
        },
        {
            name: '主变单价',
            dataIndex: 'mainTransformerUnitPrice',
            unit: '元/MVA',
            default: 50000,
            price: null,
            min: 47000,
            max: 55000,
            type: '设备相关',
            codeNum: '000009',
        },
        {
            name: '箱变单价',
            dataIndex: 'boxTransformerUnitPrice',
            unit: '元/kVA',
            default: 95,
            price: null,
            min: 90,
            max: 110,
            type: '设备相关',
            codeNum: '000010',
        },
        {
            name: '无功率补偿装置SVG单价',
            dataIndex: 'svgUnitPrice',
            unit: '元/Mvar',
            default: 70000,
            price: null,
            min: 66000,
            max: 77000,
            type: '设备相关',
            codeNum: '000011',
        },
        {
            name: '送出工程总费用',
            dataIndex: 'sendOutTotalPrice',
            unit: '万元',
            default: 0,
            price: null,
            min: 0,
            max: 10000,
            type: '设备相关',
            desc: '说明：系统确认升压站位置后自动计算。若调整价格，则以您调整的价格为准',
        },
        {
            name: '储能设备费',
            dataIndex: 'energyStorageDeviceFee',
            unit: '万元/MWh',
            default: 70,
            price: null,
            min: 60,
            max: 80,
            type: '设备相关',
            show: sessionStorage.getItem('energyStorage') == 1, // 只有储能系统为自建情况下才显示
            codeNum: '000012',
        },
        {
            name: '项目资金比例',
            dataIndex: 'fundingRatio',
            unit: '%',
            default: 20,
            price: null,
            min: 20,
            max: 100,
            type: '资金及费率',
            codeNum: '000001',
        },
        {
            name: '长期贷款利率',
            dataIndex: 'longLoanRate',
            unit: '%',
            default: 3.95,
            price: null,
            min: 0,
            max: 20,
            type: '资金及费率',
            codeNum: '000002',
        },
        {
            name: '短期贷款利率',
            dataIndex: 'shortLoanRate',
            unit: '%',
            default: 3.55,
            price: null,
            min: 0,
            max: 20,
            type: '资金及费率',
            codeNum: '000003',
        },
        {
            name: '基本预备费费率',
            dataIndex: 'basicContingencyRate',
            unit: '%',
            default: 3,
            price: null,
            min: 1,
            max: 3,
            type: '预备费',
            isParseFloat: 2,
            codeNum: '000004',
        },
        {
            name: '上网电价（含税）',
            dataIndex: 'feedInTariff',
            unit: '元/kWh',
            default: '系统自动取费',
            price: null,
            min: 0.001,
            max: 2,
            type: '发电上网',
            isParseFloat: 3
        },
        {
            name: '限电比例',
            dataIndex: 'powerRationingRatio',
            unit: '%',
            default: 0,
            price: null,
            min: 0,
            max: 50,
            type: '发电上网',
            isParseFloat: 1
        },

        {
            name: '工程前期费',
            dataIndex: 'preConstructionFee',
            unit: '万元',
            default: 80,
            price: null,
            min: 0,
            max: 10000,
            type: '其他',
        },
        {
            name: '勘查费',
            dataIndex: 'surveyFee',
            unit: '万元',
            default: '系统自动计算',
            price: null,
            min: 0,
            max: 10000,
            type: '其他',
            desc: '说明：系统会根据实际项目容量自动计算。若调整价格，则以您调整的价格为准',
        },
        {
            name: '设计费',
            dataIndex: 'designFee',
            unit: '万元',
            default: '系统自动计算',
            price: null,
            min: 0,
            max: 10000,
            type: '其他',
            desc: '说明：系统会根据实际项目容量自动计算。若调整价格，则以您调整的价格为准',
        },
        {
            name: '环境保护工程',
            dataIndex: 'environmentalProtectionFee',
            unit: '万元',
            default: '系统自动计算',
            price: null,
            min: 0,
            max: 10000,
            type: '其他',
            desc: '说明：系统会根据实际项目容量自动计算。若调整价格，则以您调整的价格为准',
        },
        {
            name: '水土保持工程',
            dataIndex: 'waterSoilConservationFee',
            unit: '万元',
            default: '系统自动计算',
            price: null,
            min: 0,
            max: 10000,
            type: '其他',
            desc: '说明：系统会根据实际项目容量自动计算。若调整价格，则以您调整的价格为准',
        },
        {
            name: '劳动安全与职业卫生工程',
            dataIndex: 'laborSafetyOccupationalHygieneFee',
            unit: '万元',
            default: '系统自动计算',
            price: null,
            min: 0,
            max: 10000,
            type: '其他',
            desc: '说明：系统会根据实际项目容量自动计算。若调整价格，则以您调整的价格为准',
        },
        {
            name: '水土保持补偿费',
            dataIndex: 'waterSoilConservationCompensationFee',
            unit: '万元',
            default: '系统自动计算',
            price: null,
            min: 0,
            max: 10000,
            type: '其他',
            desc: '说明：系统会根据实际项目容量自动计算。若调整价格，则以您调整的价格为准',
        },
        {
            name: '定员人数',
            dataIndex: 'fixNumPerson',
            unit: '人',
            default: 12,
            price: null,
            min: 1,
            max: 100,
            type: '运维',
        },
        {
            name: '人工工资（不含福利）',
            dataIndex: 'wages',
            unit: '元/人/年',
            default: 80000,
            price: null,
            min: 50000,
            max: 1000000,
            type: '运维',
        },
        {
            name: '风机质保期',
            dataIndex: 'deviceWarranty',
            unit: '年',
            default: 5,
            price: null,
            min: 1,
            max: 50,
            type: '运维',
            isParseInt: true
        },
        {
            name: '材料费（质保期内）',
            dataIndex: 'warrantyInMaterial',
            unit: '元/kW',
            default: 20,
            price: null,
            min: 0,
            max: 100,
            type: '运维',
        },
        {
            name: '材料费（质保期外）',
            dataIndex: 'warrantyOutMaterial',
            unit: '元/kW',
            default: 30,
            price: null,
            min: 0,
            max: 100,
            type: '运维',
        },
        {
            name: '其他费',
            dataIndex: 'otherFee',
            unit: '元/kW',
            default: 50,
            price: null,
            min: 0,
            max: 100,
            type: '运维',
        },
        {
            name: '保险费率',
            dataIndex: 'safeRate',
            unit: '%',
            default: 0.25,
            price: null,
            min: 0,
            max: 1,
            type: '运维',
        },
        {
            name: '修理费（质保期内）',
            dataIndex: 'warrantyInFix',
            unit: '元/kW',
            default: 25,
            price: null,
            min: 0,
            max: 100,
            type: '运维',
        },
        {
            name: '修理费（质保期外）',
            dataIndex: 'warrantyOutFix',
            unit: '元/kM',
            default: 30,
            price: null,
            min: 0,
            max: 100,
            type: '运维',
        },
        {
            name: '折旧年限',
            dataIndex: 'depreciationPeriod',
            unit: '年',
            default: 20,
            price: null,
            min: 5,
            max: 20,
            type: '运维',
            isParseInt: true
        },
        {
            name: '折旧残值',
            dataIndex: 'depreciationResidual',
            unit: '%',
            default: 5,
            price: null,
            min: 0,
            max: 5,
            type: '运维',
        },
        {
            name: '永久征地费',
            dataIndex: 'landAcquisitionFee',
            unit: '元/亩',
            default: 246790,
            price: null,
            min: 25000,
            max: 800000,
            type: '用地',
            codeNum: '000013',
        },
        {
            name: '长期征地费',
            dataIndex: 'longLandAcquisitionFee',
            unit: '元/亩',
            default: 113390,
            price: null,
            min: 10500,
            max: 200000,
            type: '用地',
            codeNum: '000014',
        },
        {
            name: '永久征地补偿费',
            dataIndex: 'landCompensation',
            unit: '元/亩',
            default: 213440,
            price: null,
            min: 105000,
            max: 300000,
            type: '用地',
            codeNum: '000015',
        },
        {
            name: '临时用地租用费',
            dataIndex: 'tempLandRentalFee',
            unit: '元/亩',
            default: 6670,
            price: null,
            min: 500,
            max: 8000,
            type: '用地',
            codeNum: '000016',
        },
        {
            name: '土地使用税',
            dataIndex: 'landUseTax',
            unit: '元/亩',
            default: 10000,
            price: null,
            min: 3000,
            max: 15000,
            type: '用地',
            codeNum: '000017',
        },
        {
            name: '土地复垦费',
            dataIndex: 'landReclamationFee',
            unit: '元/亩',
            default: 150000,
            price: null,
            min: 40000,
            max: 180000,
            type: '用地',
            codeNum: '000018',
        },
        {
            name: '青苗补偿费',
            dataIndex: 'youngCropCompensationFee',
            unit: '元/亩',
            default: 30000,
            price: null,
            min: 12000,
            max: 35000,
            type: '用地',
            codeNum: '000019',
        },
        {
            name: '青苗补偿占用面积',
            dataIndex: 'youngCropCompensationOccupiedArea',
            unit: '亩',
            default: '系统自动计算',
            price: null,
            min: 0,
            max: 10000000,
            type: '用地',
            desc: '说明：系统会根据实际占用的相关土地面积自动计算。若调整则以您调整的面积为准',
        },
        {
            name: '林地林木补偿费',
            dataIndex: 'forestLandCompensationFee',
            unit: '元/亩',
            default: 13340,
            price: null,
            min: 8000,
            max: 20000,
            type: '用地',
            codeNum: '000020',
        },
        {
            name: '林地林木占用面积',
            dataIndex: 'forestLandOccupiedArea',
            unit: '亩',
            default: '系统自动计算',
            price: null,
            min: 0,
            max: 10000000,
            type: '用地',
            desc: '说明：系统会根据实际占用的相关土地面积自动计算。若调整则以您调整的面积为准',
        },
        {
            name: '耕地占用税',
            dataIndex: 'farmlandOccupiedTax',
            unit: '元/亩',
            default: 10000,
            price: null,
            min: 2500,
            max: 66700,
            type: '用地',
            codeNum: '000021',
        },
        {
            name: '耕地占用面积',
            dataIndex: 'farmlandOccupiedArea',
            unit: '亩',
            default: '系统自动计算',
            price: null,
            min: 0,
            max: 10000000,
            type: '用地',
            desc: '说明：系统会根据实际占用的相关土地面积自动计算。若调整则以您调整的面积为准',
        },
        // {
        //     name: '风电机组5MW',
        //     dataIndex: 'windGroupJson',
        //     unit: '元/kW',
        //     default: '--',
        //     price: null,
        //     min: 1300,
        //     max: 1800,
        //     isEdit: true,
        // },
        // {
        //     name: '塔筒387.21t',
        //     dataIndex: 'towerJson',
        //     unit: '元/t',
        //     default: '--',
        //     price: null,
        //     min: 9800,
        //     max: 10800,
        //     isEdit: true,
        // },
        // {
        //     name: '主变压器SZ18-100000/110',
        //     dataIndex: 'boosterJson',
        //     unit: '元/台',
        //     default: '--',
        //     price: null,
        //     min: 20,
        //     max: 100,
        //     isEdit: true,
        // },
        // {
        //     name: '110kV GIS组合电器',
        //     dataIndex: 'fundingRatio',
        //     unit: '元/套',
        //     default: 20,
        //     price: null,
        //     min: 20,
        //     max: 100,
        //     isEdit: true,
        // },
        // {
        //     name: `无功补偿装置SVG（±20Mvar，35kV）`,
        //     dataIndex: 'svgGroupJson',
        //     unit: '元/套',
        //     default: '--',
        //     price: null,
        //     min: 20,
        //     max: 100,
        //     isEdit: true,
        // },

        //  {
        //     name: '送出工程总费用',
        //     dataIndex: 'sendOutTotalPrice',
        //     unit: '万元',
        //     default: '系统确认升压站位置后自动计算',
        //     // 填写升压站并且输入接入站位置，后台根据公式算出来一个默认值；未填写升压站但填写了接入站位置，默认值换成“系统确认升压站位置后自动计算”；未填写接入站位置，默认值换成0。用户调整值以调整值为准
        //     price: null,
        //     min: 100,
        //     max: 10000,
        // },
    ]);
    // 详情唯一标识id
    const projectDetailID = ref('');
    const computedRowSpan = (data, key) => {
        const rowSpanData = Array(data.length).fill(1);
        let i = 0;
        while (i < data.length) {
            let count = 1;
            while (i + count < data.length && data[i][key] === data[i + count][key]) {
                rowSpanData[i + count] = 0;
                ++count;
            }
            rowSpanData[i] = count;
            i += count;
        }
        return rowSpanData;
    };
    // 表头常量
    const columns = ref([]);
    // 是否扣减套餐次数
    const isDeductTimes = ref(false);
    const isDeductTimesRemark = ref('');
    onMounted(() => {
        eventBus.on('validateStep', onValidateStep);
    });
    onUnmounted(() => {
        eventBus.off('validateStep', onValidateStep);
    });
    // 监听当前是第几步骤
    const onValidateStep = async (step) => {
        if (step == 3) {
            await onInitParam();
            // 调整回显
            if (route.query.type) {
                echoData();
                if (route.query.type == 'edit') {
                    checkAdjustProjectIsDeductTimesEvent();
                } else {
                }
            }
        }
    };
    // 调整阶段判断该项目是否需要扣减次数
    const checkAdjustProjectIsDeductTimesEvent = async () => {
        const data = await checkAdjustProjectIsDeductTimes(sessionStorage.getItem('projectID'));
        console.log(data, '验证套餐扣减接口');
        if (data && data.code == 200) {
            if (data.data) {
                isDeductTimes.value = data.data?.flag;
                isDeductTimesRemark.value = data.data?.remark;
            }
        }
    };
    // 第三步参数默认值显示
    const onInitParam = async () => {
        const data = await getThreeStepDynamicParam(publicDataStore.createProjectMode == 1 ? 1 : 4 ,sessionStorage.getItem('projectID'));
        console.log(data);
        if (data && data.code == 200) {
            const requiredData = data.data.projectDetailRespDTO;
            const requiredDynamicData = data.data.projectCostRespDTOList;
            console.log(requiredDynamicData);
            dataSource.value.map((ele, eleIndex) => {
                const indexFromCodeNum = requiredDynamicData.findIndex(
                    (item) => item.code == ele.codeNum,
                );
                if (indexFromCodeNum != -1) {
                    console.log('动态', ele.dataIndex, ele.name);
                    // 代表是动态参数
                    ele.default = requiredDynamicData[indexFromCodeNum].defaultValue;
                    ele.min = requiredDynamicData[indexFromCodeNum].minValue;
                    ele.max = requiredDynamicData[indexFromCodeNum].maxValue;
                    ele.name = requiredDynamicData[indexFromCodeNum].name;
                } else {
                    ele.default =
                    requiredData[ele.dataIndex] == null
                        ? '系统自动计算'
                        : requiredData[ele.dataIndex];
                }
                // ele.default =
                //     requiredData[ele.dataIndex] == null
                //         ? '系统自动计算'
                //         : requiredData[ele.dataIndex];
                // 送出工程总费用字段特殊处理 后台返回-1需要渲染成特殊文字
                // if (ele.dataIndex == 'sendOutTotalPrice') {
                //     ele.default =
                //         requiredData[ele.dataIndex] == -1 || requiredData[ele.dataIndex] == null
                //             ? '系统自动计算'
                //             : requiredData[ele.dataIndex];
                //     console.log(ele.default);
                // }
                // 储能设备费，如果第一步是自建需要展示出来
                if (ele.dataIndex == 'energyStorageDeviceFee') {
                    ele.show = sessionStorage.getItem('energyStorage') == 1;
                }
                if (eleIndex == dataSource.value.length - 1) {
                    const rowSpanData = computedRowSpan(
                        dataSource.value.filter((ele) => ele.show == null || ele.show),
                        'type',
                    );
                    columns.value = [
                        {
                            title: '类型',
                            dataIndex: 'type',
                            width: '17%',
                            align: 'center',
                            customCell: (_, index) => {
                                return {
                                    rowSpan: rowSpanData[index],
                                };
                            },
                        },
                        {
                            title: '费用项',
                            dataIndex: 'name',
                            width: '28%',
                            align: 'center',
                        },
                        {
                            title: '单位',
                            dataIndex: 'unit',
                            width: '15%',
                            align: 'center',
                        },
                        {
                            title: '默认值',
                            dataIndex: 'default',
                            width: '20%',
                            isDesc: true,
                            align: 'center',
                        },
                        {
                            title: '调整值',
                            dataIndex: 'price',
                            width: '20%',
                            align: 'center',
                            isEdit: true,
                            type: 1,
                        },
                    ];
                }
            });
        }
    };
    // 调整数据回显
    const echoData = async () => {
        const userData = await getUserThreeStepParam(sessionStorage.getItem('projectID'));
        const data = await selectProjectInfoById({ id: sessionStorage.getItem('projectID') });
        console.log(userData, data, '=======');
        if (data && data.code == 200) {
            const projectDetail = userData.data
                ? JSON.parse(JSON.stringify(userData.data))
                : data.data.projectDetailDTO
                  ? JSON.parse(JSON.stringify(data.data.projectDetailDTO))
                  : {};
            console.log(projectDetail);
            dataSource.value.map((ele) => {
                ele.price = projectDetail[ele.dataIndex];
                // 草稿状态下还要把默认和调整值一致的去除掉
                if (route.query.type == 'draft' || !route.query.type) {
                    if (projectDetail[ele.dataIndex] == ele.default) {
                        ele.price = null;
                        // 送出工程总费用字段特殊处理 后台返回-1需要渲染成特殊文字
                        if (ele.dataIndex == 'sendOutTotalPrice' && projectDetail[ele.dataIndex] == -1) {
                            ele.price = null;
                        }
                    }
                }
            });
            projectDetailID.value = projectDetail.id || '';
            if (route.query.type == 'edit') {
                const rowSpanData = computedRowSpan(
                    dataSource.value.filter((ele) => ele.show == null || ele.show),
                    'type',
                );
                columns.value = [
                    {
                        title: '类型',
                        dataIndex: 'type',
                        width: '17%',
                        align: 'center',
                        customCell: (_, index) => {
                            console.log(index);
                            return {
                                rowSpan: rowSpanData[index],
                            };
                        },
                    },
                    {
                        title: '费用项',
                        dataIndex: 'name',
                        width: '28%',
                        align: 'center',
                    },
                    {
                        title: '单位',
                        dataIndex: 'unit',
                        width: '15%',
                        align: 'center',
                    },
                    {
                        title: '调整值',
                        dataIndex: 'price',
                        width: '20%',
                        align: 'center',
                        isEdit: true,
                        type: 1,
                    },
                ];
            }
        }
    };
    // 验证服务的有效性
    const checkPackage = async () => {
        let isEffective = true;
        await checkPackageEffective({
            companyId: sessionStorage.getItem('userId'),
            itemType: PACKAGE_TYPE.default, // 字符串类型 1风电可研 2光伏可研
        }).then((res) => {
            if (res.code == 200) {
                sessionStorage.setItem('isInitiate', res.data.isInitiate);
                if (res.data.isInitiate) {
                    // 可以去创建模板
                    isEffective = true;
                } else {
                    if (res.data.notInitiateType) {
                        messageType.value = res.data.notInitiateType;
                        TipsDialogVisible.value = true;
                    }
                    isEffective = false;
                }
            } else {
                // isShowLoading.value = false;
            }
        });
        return isEffective;
    };
    // 传数据到后台
    const postData = async (type, params) => {
        formLoading.value = true;
        try {
            const data = await submitThreeStepParam(type == 1 ? 0 : 1, params);
            if (data && data.code == 200) {
                formLoading.value = false;
                message.success('操作成功！');
                if (type == 1) {
                    // 保存成草稿停留在当前页面
                    echoData();
                    router.push({
                        path: router.currentRoute.value.fullPath,
                        query: {
                            type: 'draft'
                        },
                    });
                } else {
                    router.push({ path: '/weatherAI/reportResult' });
                }
            } else {
                formLoading.value = false;
                message.error(data.msg);
            }
        } catch (error) {
            formLoading.value = false;
        }
    };
    // 提交数据前数据处理操作
    const onBeforeSubmitForm = async (type) => {
        dataSource.value = editTableRef.value.dataList;
        // 用户行为日志--草稿,生成项目
        if (type == 1) {
            gtag('event', 'save_draft', {
                user_info_id: sessionStorage.getItem('userId'),
                project_info_id: sessionStorage.getItem('projectID'),
            });
        } else {
            gtag('event', 'build_project', {
                user_info_id: sessionStorage.getItem('userId'),
                project_info_id: sessionStorage.getItem('projectID'),
            });
        }
        const formateResult = {
            itemType: publicDataStore.createProjectMode == 1 ? 1 : 4,
            projectId: sessionStorage.getItem('projectID'),
        };
        editTableRef.value.dataList.map((ele) => {
            formateResult[ele.dataIndex] =
                ele.price || ele.price == 0
                    ? ele.price * 1
                    : typeof ele.default == 'string'
                      ? null
                      : ele.default * 1;
        });
        const params = formateResult;
        // 如果是草稿传特殊字段
        type == 1 && (params.isDraft = true);
        if (route.query.type == 'draft') {
            params.id = projectDetailID.value;
        }
        if (route.query.type == 'edit') {
            params.projectId = sessionStorage.getItem('projectID');
            params.id = projectDetailID.value;
            params.projectAdjustId = sessionStorage.getItem('originProjectID');
        }
        params.obsPath = sessionStorage.getItem('obsFilePath');
        console.log(params);
        // debugger;
        // return false;
        if (route.query.type == 'edit') {
            if (isDeductTimes.value) {
                Modal.confirm({
                    title: '套餐提示',
                    content: h(
                        'div',
                        {
                            class: 'softdog-modal-content',
                        },
                        [
                            h(
                                'p',
                                '当前调整项目因达到扣减次数条件将扣减服务1个次数，确定调整该项目么？',
                            ),
                            h(
                                'p',
                                {
                                    style: 'margin-top: 10px',
                                },
                                '满足条件为：',
                            ),
                            h(
                                'p',
                                {
                                    class: 'softdog-modal-description',
                                    style: 'margin-top: 1px',
                                },
                                isDeductTimesRemark.value,
                            ),
                            h(
                                'p',
                                {
                                    class: 'softdog-modal-description',
                                },
                                [
                                    '',
                                    h('div', [
                                        '平台客服：',
                                        h(
                                            'span',
                                            {
                                                class: 'self-bar',
                                            },
                                            '155-6259-8617',
                                        ),
                                    ]),
                                ],
                            ),
                        ],
                    ),
                    okText: '确定调整',
                    cancelText: '再考虑下',
                    onOk() {
                        // 调整项目需要先判断是否需要扣除套餐次数，如果需要扣除，要验证套餐是否有效，有效再去发送数据到后台
                        checkPackage().then((res) => {
                            if (res) {
                                postData(type, params);
                            }
                        });
                    },
                    onCancel() {
                        console.log('Cancel');
                    },
                });
            } else {
                postData(type, params);
            }
        } else {
            postData(type, params);
        }
    };
</script>
<style lang="scss" scoped>
    @import './ThreeStep.scss';
</style>
