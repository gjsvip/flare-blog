/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Login_Error_Email_Not_VerifiedInputs */

const zh_login_error_email_not_verified = /** @type {(inputs: Login_Error_Email_Not_VerifiedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`该邮箱尚未完成验证，请查收邮件完成激活`)
};

const en_login_error_email_not_verified = /** @type {(inputs: Login_Error_Email_Not_VerifiedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Email not verified. Please check your inbox to activate.`)
};

/**
* | output |
* | --- |
* | "Email not verified. Please check your inbox to activate." |
*
* @param {Login_Error_Email_Not_VerifiedInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const login_error_email_not_verified = /** @type {((inputs?: Login_Error_Email_Not_VerifiedInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Login_Error_Email_Not_VerifiedInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_login_error_email_not_verified(inputs)
	return zh_login_error_email_not_verified(inputs)
});