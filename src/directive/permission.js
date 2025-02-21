export default {
    // 在绑定元素的父组件 及他自己的所有子节点都挂载完成后调用
    mounted: (el, binding) => {
        // 控制按钮级别权限
         // 遍历按钮数组，根绝当前的路由找到这一项的按钮权限
        //  let btnAuth = buttonAuth.find(item => item.path === binding.arg)
        //  if (btnAuth) { // 找到了
        //      // 不包含此按钮权限就移除按钮
        //      !btnAuth.btn.includes(binding.value) && el.parentNode.removeChild(el)
        //  }
    },
    // 在绑定元素的父组件 及他自己的所有子节点都更新后调用
    updated: (el, binding) => {
        // if (binding.value) {
        //     binding.value[0] ? mount(el, binding.value) : unmount(el, binding.value)
        // }
    }
}