/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Reset_Password_Toast_Success_DescInputs */

const zh_reset_password_toast_success_desc = /** @type {(inputs: Reset_Password_Toast_Success_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`请使用新密码重新登录。`)
};

const en_reset_password_toast_success_desc = /** @type {(inputs: Reset_Password_Toast_Success_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Please log in again with your new password.`)
};

/**
* | output |
* | --- |
* | "Please log in again with your new password." |
*
* @param {Reset_Password_Toast_Success_DescInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const reset_password_toast_success_desc = /** @type {((inputs?: Reset_Password_Toast_Success_DescInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Reset_Password_Toast_Success_DescInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_reset_password_toast_success_desc(inputs)
	return zh_reset_password_toast_success_desc(inputs)
});