/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Comments_Guest_EmailInputs */

const zh_comments_guest_email = /** @type {(inputs: Comments_Guest_EmailInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`邮箱（选填，用于接收回复通知）`)
};

const en_comments_guest_email = /** @type {(inputs: Comments_Guest_EmailInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Email (optional, for reply notifications)`)
};

/**
* | output |
* | --- |
* | "Email (optional, for reply notifications)" |
*
* @param {Comments_Guest_EmailInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const comments_guest_email = /** @type {((inputs?: Comments_Guest_EmailInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Comments_Guest_EmailInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_comments_guest_email(inputs)
	return zh_comments_guest_email(inputs)
});