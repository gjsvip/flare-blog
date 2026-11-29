/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Register_Toast_CreatedInputs */

const zh_register_toast_created = /** @type {(inputs: Register_Toast_CreatedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`账号已创建`)
};

const en_register_toast_created = /** @type {(inputs: Register_Toast_CreatedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Account Created`)
};

/**
* | output |
* | --- |
* | "Account Created" |
*
* @param {Register_Toast_CreatedInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const register_toast_created = /** @type {((inputs?: Register_Toast_CreatedInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Register_Toast_CreatedInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_register_toast_created(inputs)
	return zh_register_toast_created(inputs)
});