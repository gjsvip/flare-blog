/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Auth_Verify_Retry_HintInputs */

const zh_auth_verify_retry_hint = /** @type {(inputs: Auth_Verify_Retry_HintInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`返回登录页，使用邮箱和密码登录后，可重新发送验证邮件。`)
};

const en_auth_verify_retry_hint = /** @type {(inputs: Auth_Verify_Retry_HintInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Return to sign in with your email and password to request a new verification email.`)
};

/**
* | output |
* | --- |
* | "Return to sign in with your email and password to request a new verification email." |
*
* @param {Auth_Verify_Retry_HintInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const auth_verify_retry_hint = /** @type {((inputs?: Auth_Verify_Retry_HintInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Auth_Verify_Retry_HintInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_auth_verify_retry_hint(inputs)
	return zh_auth_verify_retry_hint(inputs)
});