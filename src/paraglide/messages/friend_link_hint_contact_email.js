/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Friend_Link_Hint_Contact_EmailInputs */

const zh_friend_link_hint_contact_email = /** @type {(inputs: Friend_Link_Hint_Contact_EmailInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`审核结果会发到这个邮箱，无需注册账号。`)
};

const en_friend_link_hint_contact_email = /** @type {(inputs: Friend_Link_Hint_Contact_EmailInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`We'll email you the review result. No account needed.`)
};

/**
* | output |
* | --- |
* | "We'll email you the review result. No account needed." |
*
* @param {Friend_Link_Hint_Contact_EmailInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const friend_link_hint_contact_email = /** @type {((inputs?: Friend_Link_Hint_Contact_EmailInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Friend_Link_Hint_Contact_EmailInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_friend_link_hint_contact_email(inputs)
	return zh_friend_link_hint_contact_email(inputs)
});