<template>
    <div class="tips-modal-content">
        <a-modal
            v-model:open="open"
            @ok="handleOk(true)"
            class="tips-modal"
            :width="width"
            :getContainer="getContainer"
        >
            <template #title>
                <template v-if="$slots.customTitle">
                    <slot name="customTitle"></slot>
                </template>
                <div class="modal-title-content" v-else>
                    <iconpark-icon
                        name="jinggao"
                        size="22"
                        :class="tipTypes[tipType]"
                    ></iconpark-icon>
                    <span class="modal-title">{{ title }}</span>
                </div>
            </template>
            <slot name="contentBody" v-if="$slots.contentBody"></slot>
            <template #footer>
                <template v-if="$slots.footerSlot">
                    <slot name="footerSlot"></slot>
                </template>
                <div class="footer-content" v-else>
                    <div class="footer-btn-cancel" v-if="props.showCancel" @click="handleOk(false)">{{ cancelText }}</div>
                    <div class="footer-btn-ok" :class="btnClassName" @click="handleOk(true)">{{
                        okText
                    }}</div>
                </div>
            </template>
        </a-modal>
    </div>
</template>

<script setup>
    import { ref, reactive, toRefs, onBeforeMount, onMounted, watchEffect, computed } from 'vue';
    import Upload from '@/components/upload/Upload.vue';
    const props = defineProps({
        width: {
            type: String,
            default: '418px',
        },
        title: {
            type: String,
        },
        openTipsModal: {
            type: Boolean,
            default: false,
        },
        tipType: {
            type: String,
            default: 'danger',
        },
        cancelText: {
            type: String,
            default: '取消',
        },
        okText: {
            type: String,
            default: '确定',
        },
        showForm: {
            type: Boolean,
            default: false,
        },
        showCancel: {
            type: Boolean,
            default: true
        }
    });
    const open = computed({
        get() {
            return props.openTipsModal;
        },
        set(value) {
            emit('handleChangeFileModal', value);
        },
    });
    const tipTypes = {
        success: 'success',
        danger: 'danger',
        normal: 'normal',
    };
    const btnClassName = computed(() => {
        let result =
            tipTypes[props.tipType] === 'success'
                ? 'footer-btn-success'
                : tipTypes[props.tipType] === 'danger'
                  ? 'footer-btn-danger'
                  : 'footer-btn-normal';
        return result;
    });
    const emit = defineEmits(['handleChangeFileModal',"update:openTipsModal"]);
    // 关闭
    const handleOk = (val) => {
        emit('handleChangeFileModal', val);
    };
    const getContainer = () => {
        return document.querySelector('.tips-modal-content');
    };
</script>
<style scoped lang="scss">
    .tips-modal-content {
        :deep(.ant-modal-body) {
            .modalTip {
                font-size: 14px;
                color: #363b4d;
                line-height: 26px;
                margin: 16px 0 0 16px;
            }
            .modalTip-memo {
                margin: 5px 16px;
                font-size: 12px;
                display: block;
                color: #7c8294;
            }
        }
    }
    .tips-modal {
        .modal-title-content {
            display: flex;
            align-items: center;
            .modal-title {
                font-size: 16px;
                font-weight: bold;
                color: #070d2f;
                line-height: 16px;
                margin-left: 8px;
            }
            .success {
                color: #036b64;
            }
            .danger {
                color: #fc5f55;
            }
            .normal {
                color: #ff8411;
            }
        }
        .tuning-form {
            margin-top: 20px;
        }
        .tip-form-item {
            margin-left: 10px;
        }
        .footer-content {
            display: flex;
            justify-content: flex-end;
            line-height: 32px;
            font-size: 14px;
            text-align: center;
        }
        .footer-btn-cancel {
            min-width: 88px;
            padding: 0 10px;
            height: 32px;
            background: #ffffff;
            border-radius: 4px;
            border: 1px solid #d2d5e1;
            color: #363b4d;
            cursor: pointer;
        }
        .footer-btn-ok {
            min-width: 88px;
            padding: 0 10px;
            height: 32px;
            border-radius: 4px;
            font-size: 14px;
            margin-left: 16px;
            cursor: pointer;
        }
        .footer-btn-success {
            background: #036b64;
            color: #fff;
        }
        .footer-btn-danger {
            background: #fc5f55;
            color: #fff;
        }
        .footer-btn-normal {
            background: #ff8411;
            color: #fff;
        }
        .footer-btn-red {
            background: #fc5f55;
            color: #fff;
        }
    }
</style>
