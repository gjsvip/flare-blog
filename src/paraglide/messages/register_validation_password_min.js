/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Register_Validation_Password_MinInputs */

const zh_register_validation_password_min = /** @type {(inputs: Register_Validation_Password_MinInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`密码至少需要 8 位`)
};

const en_register_validation_password_min = /** @type {(inputs: Register_Validation_Password_MinInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Password must be at least 8 characters`)
};

/**
* | output |
* | --- |
* | "Password must be at least 8 characters" |
*
* @param {Register_Validation_Password_MinInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const register_validation_password_min = /** @type {((inputs?: Register_Validation_Password_MinInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Register_Validation_Password_MinInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_register_validation_password_min(inputs)
	return zh_register_validation_password_min(inputs)
});