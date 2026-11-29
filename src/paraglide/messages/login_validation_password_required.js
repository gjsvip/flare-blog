/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Login_Validation_Password_RequiredInputs */

const zh_login_validation_password_required = /** @type {(inputs: Login_Validation_Password_RequiredInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`请输入登录密码`)
};

const en_login_validation_password_required = /** @type {(inputs: Login_Validation_Password_RequiredInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Please enter your password`)
};

/**
* | output |
* | --- |
* | "Please enter your password" |
*
* @param {Login_Validation_Password_RequiredInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const login_validation_password_required = /** @type {((inputs?: Login_Validation_Password_RequiredInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Login_Validation_Password_RequiredInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_login_validation_password_required(inputs)
	return zh_login_validation_password_required(inputs)
});