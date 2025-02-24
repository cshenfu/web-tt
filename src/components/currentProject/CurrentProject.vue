<template>
    <div class="home-project-title">
        <img :src="publicDataStore.headActiveKey == 'light' ? lightVertical : windVertical" alt="" />
        <h4>最近项目</h4>
    </div>
    <ul class="home-project-list" v-if="projectList.length">
        <a-row :gutter="[16, 20]">
            <a-col :span="8" v-for="(item, index) in projectList" :key="index">
                <li class="project-list-li">
                    <div class="list-li-title">
                        <p> {{ item.projectName }}</p>
                        <div>
                            <span class="li-tag">
                                {{ tagOptions[item.itemType].name }}
                            </span>
                            <div
                                class="state-tag"
                                :class="btnsList[item.projectStatus]['stateName']['class']"
                            >
                                {{ btnsList[item.projectStatus]['stateName']['name'] }}
                                <template v-if="item.projectStatus == 4">
                                    <a-popover placement="topRight" v-if="item.reason">
                                        <template #content>
                                            <p class="error-reason">{{ item.reason }}</p>
                                        </template>
                                        <iconpark-icon
                                            class="info-icon"
                                            :name="
                                                btnsList[item.projectStatus]['stateName'][
                                                    'infoIcon'
                                                ]
                                            "
                                        ></iconpark-icon>
                                    </a-popover>
                                </template>
                            </div>
                        </div>
                    </div>
                    <a-row :gutter="{ xs: 8, sm: 16, md: 24, lg: 32 }">
                        <a-col class="gutter-row" :span="18">
                            <div class="li-memo">
                                <span
                                    ><iconpark-icon
                                        name="shijian"
                                        class="memo-icon"
                                    ></iconpark-icon>
                                    <i>{{ item.createTimeName }}</i>
                                </span>
                                <span>
                                    <iconpark-icon
                                        style="margin-left: -1px"
                                        size="16"
                                        name="weizhi"
                                        class="memo-icon"
                                    ></iconpark-icon>
                                    <i>
                                        {{ item.areaName }}
                                    </i>
                                </span>
                            </div>
                        </a-col>
                        <a-col class="gutter-row" :span="6">
                            <ul
                                class="state-btns"
                                v-if="
                                    item.projectStatus == 1 ||
                                    item.projectStatus == 5 ||
                                    item.projectStatus == 4
                                "
                            >
                                <!-- 超过两个按钮时，只显示第一个按钮，点击后显示更多按钮 -->
                                <template v-if="getStatusBtns(item).length > 2">
                                    <li
                                        v-for="(m, btnIndex) in [getStatusBtns(item)[0]]"
                                        v-softDog="{
                                            callback: m.clickEvents,
                                            params: item,
                                            packageType: item.itemType,
                                        }"
                                    >
                                        <span :class="m.specialClass ? m.specialClass : ''">{{
                                            m.btnNme
                                        }}</span>
                                    </li>
                                    <li>
                                        <DropDownList class="operation-btn-item">
                                            <template #dropDownContent>
                                                <ul class="operation-btn-more">
                                                    <template
                                                        v-for="(m, btnIndex) in getStatusBtns(item)"
                                                    >
                                                        <li
                                                            v-if="btnIndex !== 0"
                                                            class="operation-btn-more-li"
                                                            v-softDog="{
                                                                callback: m.clickEvents,
                                                                params: item,
                                                                packageType: item.itemType,
                                                            }"
                                                        >
                                                            <span> {{ m.btnNme }}</span>
                                                        </li>
                                                    </template>
                                                </ul>
                                            </template>
                                        </DropDownList>
                                    </li>
                                </template>
                                <template v-else>
                                    <li
                                        v-for="m in getStatusBtns(item)"
                                        v-softDog="{
                                            callback: m.clickEvents,
                                            params: item,
                                            packageType: item.itemType,
                                        }"
                                    >
                                        <span :class="m.specialClass ? m.specialClass : ''">{{
                                            m.btnNme
                                        }}</span>
                                    </li>
                                </template>
                            </ul>
                        </a-col>
                    </a-row>
                    <div class="list-li-content"> </div>

                    <!-- <ul
                        class="state-btns"
                        v-if="
                            item.projectStatus == 1 ||
                            item.projectStatus == 5 ||
                            item.projectStatus == 4
                        "
                    >
                        <li
                            v-for="(m, btnIndex) in getStatusBtns(item)"
                            :key="btnIndex"
                            v-softDog="{
                                callback: m.clickEvents,
                                params: item,
                                packageType: m.packageType,
                            }"
                        >
                            <iconpark-icon
                                :name="m.icon"
                                class="btn-icon"
                                :class="m.specialClass ? m.specialClass : ''"
                            ></iconpark-icon>
                            <span :class="m.specialClass ? m.specialClass : ''">{{
                                m.btnNme
                            }}</span>
                        </li>
                    </ul> -->
                </li>
            </a-col>
            <a-col :span="24" class="home-project-more" v-if="projectList.length ==12">
                <p class="home-project-btn">更多项目，可到 <span @click="goproject">我的项目</span> 查看</p>
            </a-col> 
        </a-row>

    </ul>
    <div class="empty-img-wrap" v-else>
        <img src="@/assets/img/index/empty-home.png" class="empty-img" alt="" />
        <p>您最近暂无创建项目</p>
    </div>
    <!-- 删除项目 -->
    <delete-modal-project
        ref="openDeleteModalRef"
        msg="确定删除此项目及所有历史版本么？删除后不可恢复"
        @updateList="getUpdateList"
        v-if="openDeleteModal"
    >
    </delete-modal-project>
    <!-- 一键优化 -->
    <optimization-modal
        ref="openTuningModalRef"
        v-if="openTuningModal"
        @updateList="getUpdateList"
    ></optimization-modal>
    <!--  -->
    <projectPackage
        :TipsDialogVisible="TipsDialogVisible"
        :messageType="messageType"
        @changeShowKey="TipsDialogVisible = false"
    ></projectPackage>
</template>

<script setup>
    import windVertical from '@/assets/img/vertical.png';
    import lightVertical from '@/assets/img/light-vertical.png';
    import { ref, nextTick, toRefs, onBeforeMount, onMounted, watchEffect, computed, h } from 'vue';
    import { useRoute, useRouter } from 'vue-router';
    import DeleteModalProject from '@/pages/projectManage/components/DeleteModalProject.vue';
    import OptimizationModal from '@/pages/projectManage/components/OptimizationModal.vue';
    import projectPackage from '@/components/projectPackage/projectPackage.vue';
    import { useProjectHandle } from '@/pages/projectManage/windProject/useProject';
    import { PACKAGE_TYPE } from '@/assets/js/static.js';
    import { useObsUpload } from '@/components/obsClient/obsUpload.js';
    import printJS from 'print-js';
    import { message } from 'ant-design-vue';
    import { getSimpleCapacityList, getProjectListIsCheck, getSimpleCapacityLightList } from '@/api/modules/home';
    import dayjs from 'dayjs';
    import { postLog } from '@/api/modules/userLog.js';
    import DropDownList from '@/components/tableList/components/DropDownList.vue';
    import {Modal} from 'ant-design-vue';
    import usePublicDataStore from '@/pinia/modules/public';
    const publicDataStore = usePublicDataStore()
    const obsUpload = useObsUpload();
    const route = useRoute();
    const router = useRouter();
    // 校验用户套餐提示内容
    const TipsDialogVisible = ref(false);
    const messageType = ref(4);
    // 项目类型tag
    const tagOptions = {
        1: {
            tagClass: 'wind-defaut',
            name: '一键风电可研',
        },
        2: {
            tagClass: 'wind-auto',
            name: 'AI找风资源',
        },
        3: {
            tagClass: 'wind-proposal',
            name: '项目建议书',
        },
    };
    // 编辑
    const editFile = (file) => {
        let path = null;
        switch (file.itemType) {
            case 1:
                path = publicDataStore.headActiveKey == 'light' ? '/light/create' : '/weatherAI/create';
                break;
            case 2:
                path = '/weatherAI/createAuto';
                break;
            case 3:
                path = '/weatherAI/createProposal';
                break;
            default:
                break;
        }
        sessionStorage.setItem('projectID', file.id);
        router.push({
            path: path,
            query: {
                type: 'draft',
            },
        });
    };
    // 一键优化--打开弹窗
    const openTuningModal = ref(false);
    const openTuningModalRef = ref(null);
    const handleChangeAllFile = async(file) => {
        // 用户行为日志--项目一键优化
        gtag('event', 'optimize_project', {
            user_info_id: sessionStorage.getItem('userId'),
            project_info_id: file.id,
        });
        let { checkPackage } = await useProjectHandle();
        checkPackage(file.itemType).then((res) => {
            if (res.isEffective) {
                openTuningModal.value = true;
                nextTick(() => {
                    openTuningModalRef.value.openTuningModalFn(file);
                });
            }else{
                messageType.value = res.messageType;
                TipsDialogVisible.value = res.TipsDialogVisible;
            }
        });
    };
    // 删除
    const openDeleteModal = ref(false);
    const openDeleteModalRef = ref(null);
    const handleDeleteFile = (file) => {
        openDeleteModal.value = true;
        nextTick(() => {
            openDeleteModalRef.value.openDeleteModalFn(file);
        });
    };
    // 弹窗操作之后更新列表
    const getUpdateList = (val) => {
        openDeleteModal.value = false;
        openTuningModal.value = false;
        if (val) {
            initData();
        }
    };
    // 调整
    const handleChangeFile = async (file) => {
        let path;
        switch (file.itemType) {
            case 1:
                path = publicDataStore.headActiveKey == 'light' ? '/light/create' : '/weatherAI/create';
                break;
            case 2:
                path = '/weatherAI/createAuto';
                break;
            case 3:
                path = '/weatherAI/createProposal';
                break;
            default:
                break;
        }

        // 用户行为日志--调整
        gtag('event', 'adjust_project', {
            user_info_id: sessionStorage.getItem('userId'),
            project_info_id: file.id,
        });
        try {
            let res = await getProjectListIsCheck(file.id);
            if (res.data) {
                let { checkPackage } = await useProjectHandle();
                checkPackage(file.itemType).then((res) => {
                    if (res.isEffective) {
                        sessionStorage.setItem('projectID', file.id);
                        router.push({
                            path: path,
                            query: {
                                type: 'edit',
                            },
                        });
                    }
                });
                // sessionStorage.setItem('projectID', file.id);
                // router.push({
                //     path: path,
                //     query: {
                //         type: 'edit',
                //     },
                // });
            } else {
                message.warning('目前存在该项目其他版本计算，暂不能调整');
            }
        } catch (e) {
            console.log('调整报错', e);
        }
    };
    // 一键可研预览
    const checkFile = (data) => {
        // 用户行为日志--预览报告
        gtag('event', 'report_preview', {
            user_info_id: sessionStorage.getItem('userId'),
            project_info_id: data.id,
        });
        // 用户行为日志--预览报告（给后端记录）
        postLog({ type: 1 });
        if (!data.pdfReportObjectKey) {
            message.error('暂无生成报告');
            return;
        }
        sessionStorage.setItem('pdfReportObjectKey', data.pdfReportObjectKey || '');
        window.open(location.origin + '/pdfPreview');
    };
    // 下载
    const downFile = async (file) => {
        let { checkPackage } = await useProjectHandle();
        // 用户行为日志--项目一键优化
        gtag('event', 'report_download', {
            user_info_id: sessionStorage.getItem('userId'),
            project_info_id: file.id,
        });
        // 用户行为日志--下载报告（给后端记录）
        postLog({ type: 3 });
        if (!file.pdfReportObjectKey) {
            message.error('暂无生成报告');
            return;
        }
        checkPackage(file.itemType).then((res) => {
            if (res.isEffective) {
                file.pdfReportObjectKey &&
                    obsUpload.getFileUrl(file.pdfReportObjectKey).then((res) => {
                        window.open(res);
                    });
            }
        });
    };
    // 资质盖章
    const stampFile = () => {
        // 资质盖章服务弹出提示
        Modal.info({
            width: 400,
            title: '资质盖章',
            icon: null,
            autoFocusButton: null,
            content: h(
                'div',
                {
                    class: 'softdog-modal-content',
                },
                [
                    h('p', '如需资质盖章服务可联系平台客服'),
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
        });
    };
    // 打印文件
    const printFile = async (file) => {
        let { checkPackage } = await useProjectHandle();
        gtag('event', 'report_print', {
            user_info_id: sessionStorage.getItem('userId'),
            project_info_id: file.id,
        });
        postLog({ type: 2 });
        if (!file.pdfReportObjectKey) {
            message.error('暂无生成报告');
            return;
        }
        checkPackage(file.itemType).then((res) => {
            if (res.isEffective) {
                obsUpload.getFileUrl(file.pdfReportObjectKey).then((res) => {
                    printJS({
                        // printable:
                        //     'https://test-dt.obs.cn-east-3.myhuaweicloud.com/c1/Final-%E5%8D%97%E5%B1%B1%E5%BE%AE%E8%AF%BE%E9%A1%B9%E7%9B%AE%E6%96%B0%E9%97%BB%E7%A8%BF-1211.pdf',
                        printable: res,
                        type: 'pdf',
                        header: null,
                        showModal: true,
                        modalMessage: '打印加载中，请稍后...',
                        targetStyles: ['*'],
                        style: '@page {margin:0 10mm}',
                        onLoadingEnd: function () {
                            console.log('打印加载完成');
                        },
                    });
                });
            }
        });
    };
    // AI找风资源预览
    const checkAutoFile = (data) => {
        // 用户行为日志--预览报告
        gtag('event', 'report_preview', {
            user_info_id: sessionStorage.getItem('userId'),
            project_info_id: data.id,
        });
        postLog({ type: 1 });
        sessionStorage.setItem('projectID', data.id);
        sessionStorage.setItem('projectName', data.projectName);
        // router.push({
        //     path: '/autoMapResult',
        // });
        window.open(location.origin + '/autoMapResult');
    };
    // 通用按钮配置
    const commonBtns = {
        edit: {
            btnNme: '编辑',
            icon: 'bianji',
            clickEvents: (e) => editFile(e),
        },
        delete: {
            btnNme: '删除',
            icon: 'shanchu',
            specialClass: 'delete-icon',
            clickEvents: (e) => handleDeleteFile(e),
        },
        adjust: {
            btnNme: '调整',
            icon: 'bianji',
            clickEvents: (e) => handleChangeFile(e),
        },
        preview: {
            btnNme: '预览',
            icon: 'xianshi',
            clickEvents: (e) => checkFile(e),
        },
        download: {
            btnNme: '下载',
            icon: 'xiazai',
            clickEvents: (e) => downFile(e),
        },
        stamp: {
            btnNme: '资质盖章',
            icon: 'xiazai',
            clickEvents: (e) => stampFile(e),
        },
        optimize: {
            btnNme: '一键优化',
            icon: 'youhua',
            clickEvents: (e) => handleChangeAllFile(e),
        },
        print: {
            btnNme: '打印',
            icon: 'dayin',
            clickEvents: (e) => printFile(e),
        },
        previewAtuo: {
            btnNme: '预览',
            icon: 'xianshi',
            clickEvents: (e) => checkAutoFile(e),
        },
    };
    // 操作按钮数据 1草稿 2排队中 3计算中 4计算终止 5已完成
    const btnsList = {
        1: {
            stateName: {
                class: 'draft-state',
                name: '草稿',
            },
            proposalBtns: [commonBtns.edit, commonBtns.delete],
            autoBtns: [commonBtns.edit, commonBtns.delete],
            btns: [commonBtns.edit, commonBtns.delete],
        },
        2: {
            stateName: {
                class: 'wait-state',
                name: '排队中',
            },
            btns: [],
        },
        3: {
            stateName: {
                class: 'computed-state',
                name: '计算中',
            },
            btns: [],
        },
        4: {
            stateName: {
                class: 'stop-state',
                name: '计算终止',
                infoIcon: 'tishi',
            },
            proposalBtns: [commonBtns.adjust, commonBtns.delete],
            autoBtns: [commonBtns.adjust, commonBtns.delete],
            btns: [commonBtns.adjust, commonBtns.delete],
        },
        5: {
            stateName: {
                class: 'finish-state',
                name: '已完成',
            },
            proposalBtns: [
                commonBtns.preview,
                commonBtns.download,
                commonBtns.adjust,
                commonBtns.print,
                commonBtns.delete,
            ],
            autoBtns: [commonBtns.previewAtuo, commonBtns.adjust, commonBtns.delete],
            btns: [
                commonBtns.preview,
                commonBtns.stamp,
                commonBtns.optimize,
                commonBtns.adjust,
                commonBtns.download,
                commonBtns.print,
                commonBtns.delete,
            ],
        },
    };
    // 项目数据
    const projectList = ref([]);
    //获取项目状态对应的按钮
    const getStatusBtns = (val) => {
        if (val.itemType === 1) {
            return btnsList[val.projectStatus]['btns'];
        } else if (val.itemType === 2) {
            return btnsList[val.projectStatus]['autoBtns'];
        } else if (val.itemType === 3) {
            return btnsList[val.projectStatus]['proposalBtns'];
        }
    };
    // 初始化项目列表
    const initData = async () => {
        projectList.value = [];
        try {
            let userId = sessionStorage.getItem('userId');
            let res = publicDataStore.headActiveKey == 'light' ? await getSimpleCapacityLightList(userId) : await getSimpleCapacityList(userId);

            if (res.data && res.data.length > 0) {
                projectList.value = res.data.map((item) => {
                    return {
                        ...item,
                        createTimeName: item.createTime
                            ? dayjs(item.createTime).format('YYYY-MM-DD HH:mm:ss')
                            : '--',
                        areaName: item.provinceName
                            ? `${item.provinceName}/${item.cityName}/${item.districtName}`
                            : '--',
                    };
                });
            } else {
                projectList.value = [];
            }
        } catch (e) {
            console.log('首页报错', e);
        }
    };
    const goproject = ()=> {
        router.push({
            path: publicDataStore.headActiveKey == 'light' ? '/light/project' : '/weatherAI/project'
        })
    }
    onBeforeMount(() => {
        initData();
    });
</script>
<style scoped lang="scss">
    @import './CurrentProject.scss';
</style>
