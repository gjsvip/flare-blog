/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Friend_Link_Validation_Email_InvalidInputs */

const zh_friend_link_validation_email_invalid = /** @type {(inputs: Friend_Link_Validation_Email_InvalidInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`请输入有效的邮箱地址`)
};

const en_friend_link_validation_email_invalid = /** @type {(inputs: Friend_Link_Validation_Email_InvalidInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Please enter a valid email address`)
};

/**
* | output |
* | --- |
* | "Please enter a valid email address" |
*
* @param {Friend_Link_Validation_Email_InvalidInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const friend_link_validation_email_invalid = /** @type {((inputs?: Friend_Link_Validation_Email_InvalidInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Friend_Link_Validation_Email_InvalidInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_friend_link_validation_email_invalid(inputs)
	return zh_friend_link_validation_email_invalid(inputs)
});