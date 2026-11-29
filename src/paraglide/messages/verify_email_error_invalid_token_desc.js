/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Verify_Email_Error_Invalid_Token_DescInputs */

const zh_verify_email_error_invalid_token_desc = /** @type {(inputs: Verify_Email_Error_Invalid_Token_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`邮箱验证链接已失效或过期，请重新发送。`)
};

const en_verify_email_error_invalid_token_desc = /** @type {(inputs: Verify_Email_Error_Invalid_Token_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The verification link has expired or is invalid. Please request a new one.`)
};

/**
* | output |
* | --- |
* | "The verification link has expired or is invalid. Please request a new one." |
*
* @param {Verify_Email_Error_Invalid_Token_DescInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const verify_email_error_invalid_token_desc = /** @type {((inputs?: Verify_Email_Error_Invalid_Token_DescInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Verify_Email_Error_Invalid_Token_DescInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_verify_email_error_invalid_token_desc(inputs)
	return zh_verify_email_error_invalid_token_desc(inputs)
});