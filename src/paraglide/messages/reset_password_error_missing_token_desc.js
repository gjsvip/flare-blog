/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Reset_Password_Error_Missing_Token_DescInputs */

const zh_reset_password_error_missing_token_desc = /** @type {(inputs: Reset_Password_Error_Missing_Token_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`未检测到有效的重置凭证，请点击邮件中的完整链接，或重新申请重置。`)
};

const en_reset_password_error_missing_token_desc = /** @type {(inputs: Reset_Password_Error_Missing_Token_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No valid reset token was detected. Please click the full link in your email or request a new one.`)
};

/**
* | output |
* | --- |
* | "No valid reset token was detected. Please click the full link in your email or request a new one." |
*
* @param {Reset_Password_Error_Missing_Token_DescInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const reset_password_error_missing_token_desc = /** @type {((inputs?: Reset_Password_Error_Missing_Token_DescInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Reset_Password_Error_Missing_Token_DescInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_reset_password_error_missing_token_desc(inputs)
	return zh_reset_password_error_missing_token_desc(inputs)
});