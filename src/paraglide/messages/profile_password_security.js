/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Profile_Password_SecurityInputs */

const zh_profile_password_security = /** @type {(inputs: Profile_Password_SecurityInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`修改密码`)
};

const en_profile_password_security = /** @type {(inputs: Profile_Password_SecurityInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Change Password`)
};

/**
* | output |
* | --- |
* | "Change Password" |
*
* @param {Profile_Password_SecurityInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const profile_password_security = /** @type {((inputs?: Profile_Password_SecurityInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Profile_Password_SecurityInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_profile_password_security(inputs)
	return zh_profile_password_security(inputs)
});