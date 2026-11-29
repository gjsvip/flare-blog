/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Comments_Guest_NameInputs */

const zh_comments_guest_name = /** @type {(inputs: Comments_Guest_NameInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`你的昵称`)
};

const en_comments_guest_name = /** @type {(inputs: Comments_Guest_NameInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Your name`)
};

/**
* | output |
* | --- |
* | "Your name" |
*
* @param {Comments_Guest_NameInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const comments_guest_name = /** @type {((inputs?: Comments_Guest_NameInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Comments_Guest_NameInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_comments_guest_name(inputs)
	return zh_comments_guest_name(inputs)
});