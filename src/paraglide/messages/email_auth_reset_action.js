/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Email_Auth_Reset_ActionInputs */

const zh_email_auth_reset_action = /** @type {(inputs: Email_Auth_Reset_ActionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`重置密码`)
};

const en_email_auth_reset_action = /** @type {(inputs: Email_Auth_Reset_ActionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reset Password`)
};

/**
* | output |
* | --- |
* | "Reset Password" |
*
* @param {Email_Auth_Reset_ActionInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const email_auth_reset_action = /** @type {((inputs?: Email_Auth_Reset_ActionInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Auth_Reset_ActionInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_email_auth_reset_action(inputs)
	return zh_email_auth_reset_action(inputs)
});