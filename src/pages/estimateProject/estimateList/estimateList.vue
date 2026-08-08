<template>
    <div class="template-list">
        <div class="fixed-group">
            <a-button type="primary" @click="setSetting" ghost>
                可研概算调整
            </a-button>
            <a-button type="primary" @click="createFn">
                创建项目
            </a-button>
        </div>
        <table-list
            :loading="loading"
            :tableData="dataList"
            :tableColumn="tableColumn"
            :page="page"
            @changePage="changePage"
        >
            <template #updateTime="{ record }">
                {{
                    record.updateTime
                        ? dayjs(record.updateTime).format('YYYY-MM-DD HH:mm:ss')
                        : '--'
                }}
            </template>
            <template #projectType="{ record }">
                {{ record.projectType ? getProjectTypeName[record.projectType] : '--' }}
            </template>
            <template #operation="{ record }">
                <div class="operation-btn">
                    <span class="operation-btn-item" @click.stop="editFn(record)">预览</span>
                    <span class="operation-btn-item" @click.stop="editTemplateFn(record)"
                        >编辑</span
                    >
                    <!-- <span class="operation-btn-item" @click.stop="copyTemplateFn(record)"
                        >复制</span
                    > -->
                </div>
                <div class="operation-btn">
                    <!-- <span class="operation-btn-item" @click.stop="copyTemplateFn(record)"
                        >复制</span
                    > -->
                    <span class="operation-btn-item" @click.stop="deleteBtn(record)">删除</span>
                </div>
            </template>
        </table-list>
        <!-- 编辑名称--添加子类 -->
        <modify-public
            v-if="modifyPublicFlag"
            v-model:modifyPublicFlag="modifyPublicFlag"
            :formItems="formItemsPublic"
            :initialValues="publicData"
            :title="modifyTitle"
            @getModifyPublicData="getModifyPublicData"
        ></modify-public>
        <!-- 删除 -->
        <!-- fix: :openTipsModal.sync → v-model:openTipsModal（Vue 3 已移除 .sync） -->
        <tips-modal
            v-if="deleteClassModal"
            :width="'490px'"
            title="删除提示"
            :tipType="'danger'"
            class="tip-content-modal"
            :okText="'确定删除'"
            v-model:openTipsModal="deleteClassModal"
            @handleChangeFileModal="handleChangeClose"
        >
            <template #contentBody>
                <span class="modalTip">确定删除该模版么？</span>
            </template>
        </tips-modal>
    </div>
</template>

<script setup>
    import { ref, reactive, onBeforeMount, onMounted } from 'vue';
    import { useRoute, useRouter } from 'vue-router';
    import {
        TEMPLATE_LIST_HEADER,
        EDIT_TEMPLATE_LIST_FORM,
        COPY_TEMPLATE_LIST_FORM,
    } from '../budget';
    import tableList from '@/components/tableList2/TableList.vue';
    import TipsModal from '@/components/tipsDialog/TipsModal.vue';
    import ModifyPublic from '../components/ModifyPublic.vue';
    import {
        getEstimateProjectList,
        createEstimateProject,
        deleteEstimateProject,
    } from '@/api/modules/sourceData/estimateProject.js';
    import {
        getQuotaCatalogList,
        getTakeFeeList,
    } from '@/api/modules/sourceData/budgetManagement.js';
    import dayjs from 'dayjs';
    import { message } from 'ant-design-vue';

    const route = useRoute();
    const router = useRouter();

    const loading = ref(false);
    const dataList = ref([]);
    const page = ref({
        pageNo: 1,
        pageSize: 10,
        total: 0,
    });
    const getProjectTypeName = reactive({
        1: '风电',
        2: '光伏',
    });
    const tableColumn = reactive([...TEMPLATE_LIST_HEADER]);

    // 编辑弹窗
    const modifyPublicFlag = ref(false);
    const publicData = ref({});
    const modifyType = ref('');
    const modifyTitle = ref('');
    // fix: 改为 ref，避免 reactive([]) 整体替换时响应性断开
    const formItemsPublic = ref([]);

    const quotaCatalogData = ref([]);
    const feeVersionManageData = ref([]);

    // 删除
    const deleteClassModal = ref(false);

    const changePage = (val) => {
        page.value.pageNo = val.page;
        page.value.pageSize = val.pageSize;
        getData();
    };

    // 获取列表
    const getData = async () => {
        loading.value = true;
        const { pageNo, pageSize } = page.value;
        try {
            const res = await getEstimateProjectList({ pageNo, pageSize, platformType:2 });
            if (res.code == 200 && res.data?.list) {
                dataList.value = res.data.list;
                page.value.total = res.data.total;
            } else {
                dataList.value = [];
                page.value.total = 0;
            }
        } catch (err) {
            console.log('报错', err);
        } finally {
            // fix: 移到 finally，接口异常时 loading 也能正常关闭
            loading.value = false;
        }
    };

    // 深拷贝表单配置，避免污染原始常量 EDIT_TEMPLATE_LIST_FORM
    const cloneFormItems = (source) => JSON.parse(JSON.stringify(source));

    // 模版设置（跳转）
    const editTemplateFn = (record) => {
        console.log(record)
        router.push({
            path: '/costEstimate/set',
            query: {
                id: record.id,
                quotaCatalogId: record.quotaCatalogId,
                fromType:"costEstimate"
            },
        });
    };

    // 复制
    const copyTemplateFn = (record) => {
        const originData = { ...record };
        modifyTitle.value = '复制模版';
        modifyType.value = 'copy';
        // fix: 赋值给 .value，保持响应性
        formItemsPublic.value = cloneFormItems(COPY_TEMPLATE_LIST_FORM);
        originData.projectName = `${record.projectName}_副本`;
        originData.tag = `${record.tag}_new`;
        publicData.value = { ...originData };
        modifyPublicFlag.value = true;
    };

    // 新增
    const createFn = () => {
        
        router.push({
            path: '/costEstimate/estimateList',
            query: {
                fromType:"costEstimate"
            },
        });
    };


    const setSetting = () => {
        console.log("可研概算调整")
    }

    // 预览按钮跳转函数（跳新建预览页面）
    const editFn = (record) => {
        router.push({
            path: '/costEstimate/newTemplatePreview',
            query: {
                id: record.id,
                quotaCatalogId: record.quotaCatalogId,
                fromType:"costEstimate"
            },
        });
    };

    // 获取弹窗提交数据
    const getModifyPublicData = async (val) => {
        const { id, projectName, feeManageId, projectType, quotaCatalogId, tag } = val;
        const params = {
            id,
            projectName,
            projectType,
            quotaCatalogId,
            feeManageId,
            tag,
        };
        if (modifyType.value === 'edit') {
            params.operateType = 2;
        } else if (modifyType.value === 'add') {
            params.operateType = 1;
        } else {
            params.operateType = 3;
        }
        const res = await createEstimateProject(params);
        if (res.code == 200) {
            message.success('操作成功！');
            getData();
        }
    };

    // 模版-删除（点击删除按钮）
    const deleteBtn = (val) => {
        publicData.value = { ...val };
        deleteClassModal.value = true;
    };

    // 删除确认/取消回调
    const handleChangeClose = (val) => {
        if (val) {
            submitDeleteData();
        }
        deleteClassModal.value = false;
    };

    // 提交删除
    const submitDeleteData = async () => {
        try {
            const res = await deleteEstimateProject(publicData.value.id);
            if (res.code == 200) {
                message.success('操作成功！');
                getData();
            }
        } catch (err) {}
    };

    // 获取定额库 & 费用项下拉选项，写入 EDIT_TEMPLATE_LIST_FORM 各项的 options
    // fix: 仅在此处直接改常量（初始化一次），后续 createFn/editFn 用深拷贝读取
    const getQuotaLibData = async () => {
        try {
            const [res, rew] = await Promise.all([
                getQuotaCatalogList({ quotaProjectType: 1, pageNo: 1, pageSize: 1000 }),
                getTakeFeeList({ quotaProjectType: 1, pageNo: 1, pageSize: 1000 }),
            ]);
            if (res.code == 200) {
                quotaCatalogData.value = res.data.list || [];
                const index = EDIT_TEMPLATE_LIST_FORM.findIndex(
                    (m) => m.dataIndex == 'quotaCatalogId',
                );
                if (index > -1) {
                    EDIT_TEMPLATE_LIST_FORM[index]['options'] = res.data.list.map((m) => ({
                        label: m.quotaCatalog,
                        value: m.id,
                    }));
                }
            }
            if (rew.code == 200) {
                feeVersionManageData.value = rew.data.list || [];
                const index = EDIT_TEMPLATE_LIST_FORM.findIndex(
                    (m) => m.dataIndex == 'feeManageId',
                );
                if (index > -1) {
                    EDIT_TEMPLATE_LIST_FORM[index]['options'] = rew.data.list.map((m) => ({
                        label: m.feeVersion,
                        value: m.id,
                    }));
                }
            }
        } catch (err) {}
    };

    onBeforeMount(() => {
        getQuotaLibData();
    });

    onMounted(() => {
        getData();
    });
</script>

<style scoped lang="scss">
@import '@/assets/css/fixedGroup.scss';
    .template-list {
        border-radius: 12px 0 0 0;
        margin: 8px 0 0 16px;
        background-color: #fff;
        padding: 24px 24px 16px 24px;
        min-height: calc(100vh - 120px);
    }
    :deep(.table-list){
        margin-top: 40px;
    }
</style>
