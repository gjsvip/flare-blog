/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Login_Forgot_Password_FuwariInputs */

const zh_login_forgot_password_fuwari = /** @type {(inputs: Login_Forgot_Password_FuwariInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`忘记密码？`)
};

const en_login_forgot_password_fuwari = /** @type {(inputs: Login_Forgot_Password_FuwariInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Forgot password?`)
};

/**
* | output |
* | --- |
* | "Forgot password?" |
*
* @param {Login_Forgot_Password_FuwariInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const login_forgot_password_fuwari = /** @type {((inputs?: Login_Forgot_Password_FuwariInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Login_Forgot_Password_FuwariInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_login_forgot_password_fuwari(inputs)
	return zh_login_forgot_password_fuwari(inputs)
});