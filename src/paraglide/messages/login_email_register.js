/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Login_Email_RegisterInputs */

const zh_login_email_register = /** @type {(inputs: Login_Email_RegisterInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`使用邮箱注册`)
};

const en_login_email_register = /** @type {(inputs: Login_Email_RegisterInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Register with email`)
};

/**
* | output |
* | --- |
* | "Register with email" |
*
* @param {Login_Email_RegisterInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const login_email_register = /** @type {((inputs?: Login_Email_RegisterInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Login_Email_RegisterInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_login_email_register(inputs)
	return zh_login_email_register(inputs)
});