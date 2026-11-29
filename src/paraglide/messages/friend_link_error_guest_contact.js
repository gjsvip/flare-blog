/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Friend_Link_Error_Guest_ContactInputs */

const zh_friend_link_error_guest_contact = /** @type {(inputs: Friend_Link_Error_Guest_ContactInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`请填写你的称呼和联系邮箱。`)
};

const en_friend_link_error_guest_contact = /** @type {(inputs: Friend_Link_Error_Guest_ContactInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Please fill in your name and contact email.`)
};

/**
* | output |
* | --- |
* | "Please fill in your name and contact email." |
*
* @param {Friend_Link_Error_Guest_ContactInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const friend_link_error_guest_contact = /** @type {((inputs?: Friend_Link_Error_Guest_ContactInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Friend_Link_Error_Guest_ContactInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_friend_link_error_guest_contact(inputs)
	return zh_friend_link_error_guest_contact(inputs)
});