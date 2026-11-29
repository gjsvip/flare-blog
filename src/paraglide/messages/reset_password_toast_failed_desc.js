/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Reset_Password_Toast_Failed_DescInputs */

const zh_reset_password_toast_failed_desc = /** @type {(inputs: Reset_Password_Toast_Failed_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`重置链接可能已失效或过期，请重新申请。`)
};

const en_reset_password_toast_failed_desc = /** @type {(inputs: Reset_Password_Toast_Failed_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The reset link may have expired or is invalid. Please request a new one.`)
};

/**
* | output |
* | --- |
* | "The reset link may have expired or is invalid. Please request a new one." |
*
* @param {Reset_Password_Toast_Failed_DescInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const reset_password_toast_failed_desc = /** @type {((inputs?: Reset_Password_Toast_Failed_DescInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Reset_Password_Toast_Failed_DescInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_reset_password_toast_failed_desc(inputs)
	return zh_reset_password_toast_failed_desc(inputs)
});