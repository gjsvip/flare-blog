/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Comments_Guest_HintInputs */

const zh_comments_guest_hint = /** @type {(inputs: Comments_Guest_HintInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`不用注册，填个昵称就能评论`)
};

const en_comments_guest_hint = /** @type {(inputs: Comments_Guest_HintInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No sign-up needed, just leave a name`)
};

/**
* | output |
* | --- |
* | "No sign-up needed, just leave a name" |
*
* @param {Comments_Guest_HintInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const comments_guest_hint = /** @type {((inputs?: Comments_Guest_HintInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Comments_Guest_HintInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_comments_guest_hint(inputs)
	return zh_comments_guest_hint(inputs)
});