/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Email_Auth_Verification_SubjectInputs */

const zh_email_auth_verification_subject = /** @type {(inputs: Email_Auth_Verification_SubjectInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`验证您的邮箱`)
};

const en_email_auth_verification_subject = /** @type {(inputs: Email_Auth_Verification_SubjectInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Verify your email`)
};

/**
* | output |
* | --- |
* | "Verify your email" |
*
* @param {Email_Auth_Verification_SubjectInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const email_auth_verification_subject = /** @type {((inputs?: Email_Auth_Verification_SubjectInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Auth_Verification_SubjectInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_email_auth_verification_subject(inputs)
	return zh_email_auth_verification_subject(inputs)
});