/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Register_Toast_ActivatedInputs */

const zh_register_toast_activated = /** @type {(inputs: Register_Toast_ActivatedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`账号已激活。`)
};

const en_register_toast_activated = /** @type {(inputs: Register_Toast_ActivatedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Account activated.`)
};

/**
* | output |
* | --- |
* | "Account activated." |
*
* @param {Register_Toast_ActivatedInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const register_toast_activated = /** @type {((inputs?: Register_Toast_ActivatedInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Register_Toast_ActivatedInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_register_toast_activated(inputs)
	return zh_register_toast_activated(inputs)
});