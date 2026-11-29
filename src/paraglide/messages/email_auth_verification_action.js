/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Email_Auth_Verification_ActionInputs */

const zh_email_auth_verification_action = /** @type {(inputs: Email_Auth_Verification_ActionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`验证邮箱`)
};

const en_email_auth_verification_action = /** @type {(inputs: Email_Auth_Verification_ActionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Verify Email`)
};

/**
* | output |
* | --- |
* | "Verify Email" |
*
* @param {Email_Auth_Verification_ActionInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const email_auth_verification_action = /** @type {((inputs?: Email_Auth_Verification_ActionInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Auth_Verification_ActionInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_email_auth_verification_action(inputs)
	return zh_email_auth_verification_action(inputs)
});