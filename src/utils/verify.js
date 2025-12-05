// 手机号规则校验
export function verifyPhone() {
    return /^(0|86|17951)?(13[0-9]|15[012356789]|166|17[3678]|18[0-9]|14[57])[0-9]{8}$/;
}
// 密码规则校验
export function verifyPwd() {
    return /^(?=.*[a-zA-Z])(?=.*\d).{8,64}$/;
}
