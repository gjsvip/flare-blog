/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Email_Auth_Expiry_NoticeInputs */

const zh_email_auth_expiry_notice = /** @type {(inputs: Email_Auth_Expiry_NoticeInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`此链接将在 1 小时后过期。`)
};

const en_email_auth_expiry_notice = /** @type {(inputs: Email_Auth_Expiry_NoticeInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This link expires in 1 hour.`)
};

/**
* | output |
* | --- |
* | "This link expires in 1 hour." |
*
* @param {Email_Auth_Expiry_NoticeInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const email_auth_expiry_notice = /** @type {((inputs?: Email_Auth_Expiry_NoticeInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Auth_Expiry_NoticeInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_email_auth_expiry_notice(inputs)
	return zh_email_auth_expiry_notice(inputs)
});