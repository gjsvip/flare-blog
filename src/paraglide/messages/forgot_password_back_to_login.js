/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Forgot_Password_Back_To_LoginInputs */

const zh_forgot_password_back_to_login = /** @type {(inputs: Forgot_Password_Back_To_LoginInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`返回登录`)
};

const en_forgot_password_back_to_login = /** @type {(inputs: Forgot_Password_Back_To_LoginInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Back to Login`)
};

/**
* | output |
* | --- |
* | "Back to Login" |
*
* @param {Forgot_Password_Back_To_LoginInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const forgot_password_back_to_login = /** @type {((inputs?: Forgot_Password_Back_To_LoginInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Forgot_Password_Back_To_LoginInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_forgot_password_back_to_login(inputs)
	return zh_forgot_password_back_to_login(inputs)
});