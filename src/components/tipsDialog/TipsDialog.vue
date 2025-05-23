<template>
    <div>
        <a-modal
            v-model:visible="dialogVisible"
            :title="title"
            :width="width"
            :centered="center"
            :destroy-on-close="destroyOnClose"
            :wrap-class-name="customClass"
            @cancel="emits('cancel')"
        >
            <template #default>
                <slot />
            </template>
            <template #header>
                <slot name="title" />
            </template>
            <template #footer>
                <slot name="footer" />
            </template>
        </a-modal>
    </div>
</template>

<script  setup>
    import { ref, watchEffect, onMounted } from 'vue';
    const props = withDefaults(defineProps(), {
        visible: false,
        title: '提示',
        fullscreen: false,
        width: '30%',
        center: false,
        customClass: 'tips_dialog',
        alignCenter: false,
        destroyOnClose: true,
    });
    const emits = defineEmits(['cancel']);
    const dialogVisible = ref(false);
    watchEffect(() => (dialogVisible.value = props.visible));
</script>
<style lang="scss" scoped></style>
