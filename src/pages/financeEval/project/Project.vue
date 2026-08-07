<template>
    <div class="my-project-list">
        <!-- 搜索栏 -->
        <FinanceSearchBar @search="onSearch" />

        <a-table
            :columns="columns"
            :data-source="tableData"
            :loading="loading"
            row-key="id"
            :pagination="pagination"
            @change="handleTableChange"
        >
            <template #bodyCell="{ column, record }">
                <!-- 项目区域 -->
                <template v-if="column.key === 'region'">
                    {{ [record.provinceName, record.cityName, record.districtName].filter(Boolean).join('/') || '-' }}
                </template>
                <!-- 状态 -->
                <template v-if="column.key === 'status'">
                    <div v-if="record.status === 0" class="status-tag default-icon">草稿</div>
                    <div v-else-if="record.status === 1" class="status-tag compute-icon">计算中</div>
                    <div v-else-if="record.status === 2" class="status-tag finish-icon">完成</div>
                    <div v-else class="status-tag default-icon">-</div>
                </template>
                <!-- 来源 -->
                <template v-if="column.key === 'source'">
                    {{ SOURCE_MAP[record.platformType] ?? '-' }}
                </template>
                <!-- 创建时间 -->
                <template v-if="column.key === 'createTime'">
                    {{ formatTime(record.createTime) }}
                </template>
                <!-- 操作 -->
                <template v-if="column.key === 'action'">
                    <div class="operation-btn">
                        <span class="operation-btn-item" @click="goEdit(record)">编辑</span>
                        <span class="operation-btn-item danger" @click="showDeleteModal(record)">删除</span>
                    </div>
                    <div class="operation-btn">
                        <span class="operation-btn-item" @click="goPreview(record)">预览</span>
                    </div>
                </template>
            </template>
        </a-table>

        <!-- 删除确认弹窗 -->
        <a-modal
            v-model:open="deleteVisible"
            title="确认删除"
            :ok-button-props="{ danger: true, type: 'primary' }"
            ok-text="删除"
            cancel-text="取消"
            @ok="handleDelete"
        >
            <p>确认删除项目「{{ pendingRecord?.projectName }}」？此操作不可恢复。</p>
        </a-modal>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { message } from 'ant-design-vue';
import FinanceSearchBar from './FinanceSearchBar.vue';
import { getProjectList, deletProjectById } from '@/api/modules/pric.js';

const router = useRouter();
const route  = useRoute();

// ─── 枚举映射 ──────────────────────────────────────────────
const SOURCE_MAP = { 1: '系统', 2: '用户' };

// ─── 时间格式化（时间戳 → YYYY-MM-DD HH:mm） ───────────────
function formatTime(ts) {
    if (!ts) return '-';
    const d = new Date(ts);
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// ─── 表格列定义 ────────────────────────────────────────────
const columns = [
    { title: '项目编号', dataIndex: 'id',          key: 'id',         width: 130 },
    { title: '项目名称', dataIndex: 'projectName',  key: 'projectName' },
    { title: '项目区域', key: 'region' },
    { title: '状态',     key: 'status' },
    { title: '来源',     key: 'source' },
    { title: '创建时间', key: 'createTime' },
    { title: '操作',     key: 'action',             width: 200, fixed: 'right' },
];

// ─── 表格数据 ──────────────────────────────────────────────
const loading    = ref(false);
const tableData  = ref([]);
const pagination = ref({ current: 1, pageSize: 10, total: 0, showSizeChanger: true });

// ─── 当前搜索条件缓存 ──────────────────────────────────────
const currentSearchKey = ref({});

// ─── 请求列表 ──────────────────────────────────────────────
const fetchList = async (page = pagination.value.current) => {
    loading.value = true;
    try {
        const sk = currentSearchKey.value;
        const params = {
            pageNo:          page,
            pageSize:        pagination.value.pageSize,
            platformType:    2,
            projectName:     sk.projectName  || undefined,
            projectType:     sk.projectType  ?? undefined,
            status:          sk.status !== null && sk.status !== undefined ? sk.status : undefined,
            createTimeStart: sk.dataTime?.[0] || undefined,
            createTimeEnd:   sk.dataTime?.[1] || undefined,
            provinceCode:    sk.areaCode?.[0] || undefined,
            cityCode:        sk.areaCode?.[1] || undefined,
            districtCode:    sk.areaCode?.[2] || undefined,
        };
        const res = await getProjectList(params);
        if (res && res.code === 200) {
            tableData.value          = res.data?.list  ?? [];
            pagination.value.total   = res.data?.total ?? 0;
            pagination.value.current = page;
        } else {
            message.error(res?.msg || '获取项目列表失败');
        }
    } catch {
        message.error('获取项目列表失败，请稍后重试');
    } finally {
        loading.value = false;
    }
};

// ─── 搜索栏回调 ────────────────────────────────────────────
const onSearch = ({ searchKey, page }) => {
    currentSearchKey.value = searchKey;
    pagination.value.current = 1;
    fetchList(page ?? 1);
};

// ─── 翻页 / 改每页条数 ─────────────────────────────────────
const handleTableChange = (pag) => {
    pagination.value.pageSize = pag.pageSize;
    fetchList(pag.current);
};

// ─── 删除弹窗 ──────────────────────────────────────────────
const deleteVisible = ref(false);
const pendingRecord = ref(null);

function showDeleteModal(record) {
    pendingRecord.value = record;
    deleteVisible.value = true;
}

const handleDelete = async () => {
    try {
        const res = await deletProjectById(pendingRecord.value.id);
        if (res && res.code === 200) {
            message.success('删除成功');
            deleteVisible.value = false;
            const lastPage = Math.ceil((pagination.value.total - 1) / pagination.value.pageSize) || 1;
            fetchList(Math.min(pagination.value.current, lastPage));
        } else {
            message.error(res?.msg || '删除失败');
        }
    } catch {
        message.error('删除失败，请稍后重试');
    }
};

// ─── 路由跳转 ──────────────────────────────────────────────
const goCreate = () => {
    router.push({ path: '/financeEval/create', query: route.query });
};

const goEdit = (record) => {
    router.push({ path: '/financeEval/create', query: { ...route.query, id: record.projectId, projectId: record.id,fromType:"financeEval" } });
};

// ─── 预览跳转（保留 head + 侧边栏 layout） ──────────────────
// 路由路径待你确认后替换 '/financeEval/preview'
const goPreview = (record) => {
    router.push({
        path: '/financeEval/preview',
        query: { ...route.query, id: record.projectId, projectId: record.id,fromType:"financeEval" },
    });
};

onMounted(() => fetchList(1));
</script>

<style scoped lang="scss">
$primary-color: var(--theme);

.my-project-list {
    padding: 16px 24px 30px 24px;
    margin: 8px 0 0 16px;
    height: 100%;
    background-color: #fff;
    border-radius: 12px 0 0 0 ;
    .finance-project-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;

        .title {
            font-size: 16px;
            font-weight: 600;
            color: #363b4d;
        }
    }
}

// ── 状态标签（与 project.scss 保持一致）──────────────────────
.status-tag {
    display: inline-block;
    padding: 0 8px;
    height: 22px;
    background: #fef1df;
    border-radius: 2px;
    text-align: center;
    font-size: 12px;
    line-height: 22px;
    min-width: 64px;
}
.default-icon {
    background: #f1f1f1;
    color: #999999;
}
.compute-icon {
    background-color: rgba(229, 240, 239, 1);
    color: rgba(3, 107, 100, 1);
}
.finish-icon {
    background: #e8f7e3;
    color: #50b72a;
}
.error-icon {
    background: #ffeeef;
    color: #ff5f61;
}
.pending-icon {
    color: #ff8411;
}

// ── 操作列（与 project.scss 保持一致）────────────────────────
.operation-btn {
    display: flex;
    align-items: center;
    line-height: 1.6;

    .operation-btn-item {
        font-size: 13px;
        color: $primary-color;
        cursor: pointer;
        padding: 0 4px;

        &:hover {
            opacity: 0.8;
        }

        & + .operation-btn-item {
            margin-left: 8px;
        }

        &.danger {
            color: #ff4d4f;
        }
    }
}
</style>
