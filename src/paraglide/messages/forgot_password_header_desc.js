/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Forgot_Password_Header_DescInputs */

const zh_forgot_password_header_desc = /** @type {(inputs: Forgot_Password_Header_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`请输入你的注册邮箱，我们将向你发送重置密码的链接。`)
};

const en_forgot_password_header_desc = /** @type {(inputs: Forgot_Password_Header_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Enter your registered email address and we will send you a password reset link.`)
};

/**
* | output |
* | --- |
* | "Enter your registered email address and we will send you a password reset link." |
*
* @param {Forgot_Password_Header_DescInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const forgot_password_header_desc = /** @type {((inputs?: Forgot_Password_Header_DescInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Forgot_Password_Header_DescInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_forgot_password_header_desc(inputs)
	return zh_forgot_password_header_desc(inputs)
});