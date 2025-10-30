<template>
    <div class="copyRight">
        <span>©{{ new Date().getFullYear() }} 五环绿能（北京）工程科技有限公司</span>
        <i></i>
        <span class="special" @click="goJump()">ICP备案号：京ICP备2023040731号-1</span>
        <i></i>
        <span class="special" @click="goJump('https://beian.mps.gov.cn/#/query/webSearch?code=11010802044298')">
            <img class="police-icon" src="../../assets/img/police.png" alt="" />
            京公网安备号：11010802044298
        </span>
    </div>
</template>
<style scoped lang="scss">
    .copyRight {
        display: flex;
        justify-content: center;
        align-items: center;
        background: #f2f2f2;
        height: 44px;
        color: #7c8294;
        font-size: 12px;
        i {
            display: inline-block;
            height: 12px;
            width: 1px;
            margin: 0 10px;
            background-color: #7c8294;
        }
        span {
            display: flex;
            align-items: center;
            flex: none;
            margin: 0px 5px;
            justify-content: center;
            &.special {
                cursor: pointer;
                &:hover {
                    color: #0389EA;
                    font-weight: bold;
                }
            }
        }
        .police-icon {
            margin-right: 5px;
        }
    }
</style>
<script setup>
    // 新窗口打开备案链接
    const goJump = (path) => {
        window.open(path ? path : 'https://beian.miit.gov.cn/#/Integrated/recordQuery');
    };
</script>
