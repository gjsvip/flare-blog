/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Auth_Error_User_Already_ExistsInputs */

const zh_auth_error_user_already_exists = /** @type {(inputs: Auth_Error_User_Already_ExistsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`该邮箱已被注册。`)
};

const en_auth_error_user_already_exists = /** @type {(inputs: Auth_Error_User_Already_ExistsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This email has already been registered.`)
};

/**
* | output |
* | --- |
* | "This email has already been registered." |
*
* @param {Auth_Error_User_Already_ExistsInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const auth_error_user_already_exists = /** @type {((inputs?: Auth_Error_User_Already_ExistsInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Auth_Error_User_Already_ExistsInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_auth_error_user_already_exists(inputs)
	return zh_auth_error_user_already_exists(inputs)
});