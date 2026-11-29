/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Reset_Password_Error_Expired_TitleInputs */

const zh_reset_password_error_expired_title = /** @type {(inputs: Reset_Password_Error_Expired_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`重置链接无效或已过期`)
};

const en_reset_password_error_expired_title = /** @type {(inputs: Reset_Password_Error_Expired_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reset link invalid or expired`)
};

/**
* | output |
* | --- |
* | "Reset link invalid or expired" |
*
* @param {Reset_Password_Error_Expired_TitleInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const reset_password_error_expired_title = /** @type {((inputs?: Reset_Password_Error_Expired_TitleInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Reset_Password_Error_Expired_TitleInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_reset_password_error_expired_title(inputs)
	return zh_reset_password_error_expired_title(inputs)
});