/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Email_Auth_Reset_DescInputs */

const zh_email_auth_reset_desc = /** @type {(inputs: Email_Auth_Reset_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`我们收到了重置您账户密码的请求。如果您没有发起此请求，请忽略此邮件。`)
};

const en_email_auth_reset_desc = /** @type {(inputs: Email_Auth_Reset_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`We received a request to reset your account password. If you did not make this request, you can ignore this email.`)
};

/**
* | output |
* | --- |
* | "We received a request to reset your account password. If you did not make this request, you can ignore this email." |
*
* @param {Email_Auth_Reset_DescInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const email_auth_reset_desc = /** @type {((inputs?: Email_Auth_Reset_DescInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Auth_Reset_DescInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_email_auth_reset_desc(inputs)
	return zh_email_auth_reset_desc(inputs)
});