/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Reset_Password_Toast_SuccessInputs */

const zh_reset_password_toast_success = /** @type {(inputs: Reset_Password_Toast_SuccessInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`密码已更新`)
};

const en_reset_password_toast_success = /** @type {(inputs: Reset_Password_Toast_SuccessInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Password Updated`)
};

/**
* | output |
* | --- |
* | "Password Updated" |
*
* @param {Reset_Password_Toast_SuccessInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const reset_password_toast_success = /** @type {((inputs?: Reset_Password_Toast_SuccessInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Reset_Password_Toast_SuccessInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_reset_password_toast_success(inputs)
	return zh_reset_password_toast_success(inputs)
});