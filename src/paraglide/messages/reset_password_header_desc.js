/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Reset_Password_Header_DescInputs */

const zh_reset_password_header_desc = /** @type {(inputs: Reset_Password_Header_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`身份验证通过，请在下方设置新密码。`)
};

const en_reset_password_header_desc = /** @type {(inputs: Reset_Password_Header_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Identity verified. Please set your new password below.`)
};

/**
* | output |
* | --- |
* | "Identity verified. Please set your new password below." |
*
* @param {Reset_Password_Header_DescInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const reset_password_header_desc = /** @type {((inputs?: Reset_Password_Header_DescInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Reset_Password_Header_DescInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_reset_password_header_desc(inputs)
	return zh_reset_password_header_desc(inputs)
});