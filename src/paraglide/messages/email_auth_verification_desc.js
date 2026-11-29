/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Email_Auth_Verification_DescInputs */

const zh_email_auth_verification_desc = /** @type {(inputs: Email_Auth_Verification_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`请点击下方链接以完成邮箱验证。此步骤是为了确保您的账户安全。`)
};

const en_email_auth_verification_desc = /** @type {(inputs: Email_Auth_Verification_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Please click the link below to verify your email. This step helps keep your account secure.`)
};

/**
* | output |
* | --- |
* | "Please click the link below to verify your email. This step helps keep your account secure." |
*
* @param {Email_Auth_Verification_DescInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const email_auth_verification_desc = /** @type {((inputs?: Email_Auth_Verification_DescInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Auth_Verification_DescInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_email_auth_verification_desc(inputs)
	return zh_email_auth_verification_desc(inputs)
});