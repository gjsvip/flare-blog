/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Register_Validation_Name_MaxInputs */

const zh_register_validation_name_max = /** @type {(inputs: Register_Validation_Name_MaxInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`昵称不能超过 20 个字符`)
};

const en_register_validation_name_max = /** @type {(inputs: Register_Validation_Name_MaxInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nickname must be at most 20 characters`)
};

/**
* | output |
* | --- |
* | "Nickname must be at most 20 characters" |
*
* @param {Register_Validation_Name_MaxInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const register_validation_name_max = /** @type {((inputs?: Register_Validation_Name_MaxInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Register_Validation_Name_MaxInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_register_validation_name_max(inputs)
	return zh_register_validation_name_max(inputs)
});