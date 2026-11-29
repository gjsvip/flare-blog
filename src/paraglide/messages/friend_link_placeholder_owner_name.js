/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Friend_Link_Placeholder_Owner_NameInputs */

const zh_friend_link_placeholder_owner_name = /** @type {(inputs: Friend_Link_Placeholder_Owner_NameInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`怎么称呼你？`)
};

const en_friend_link_placeholder_owner_name = /** @type {(inputs: Friend_Link_Placeholder_Owner_NameInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`How should we call you?`)
};

/**
* | output |
* | --- |
* | "How should we call you?" |
*
* @param {Friend_Link_Placeholder_Owner_NameInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const friend_link_placeholder_owner_name = /** @type {((inputs?: Friend_Link_Placeholder_Owner_NameInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Friend_Link_Placeholder_Owner_NameInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_friend_link_placeholder_owner_name(inputs)
	return zh_friend_link_placeholder_owner_name(inputs)
});