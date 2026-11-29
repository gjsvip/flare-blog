/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Register_Validation_Password_MismatchInputs */

const zh_register_validation_password_mismatch = /** @type {(inputs: Register_Validation_Password_MismatchInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`两次输入的密码不一致`)
};

const en_register_validation_password_mismatch = /** @type {(inputs: Register_Validation_Password_MismatchInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Passwords do not match`)
};

/**
* | output |
* | --- |
* | "Passwords do not match" |
*
* @param {Register_Validation_Password_MismatchInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const register_validation_password_mismatch = /** @type {((inputs?: Register_Validation_Password_MismatchInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Register_Validation_Password_MismatchInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_register_validation_password_mismatch(inputs)
	return zh_register_validation_password_mismatch(inputs)
});