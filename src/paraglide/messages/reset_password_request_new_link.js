/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Reset_Password_Request_New_LinkInputs */

const zh_reset_password_request_new_link = /** @type {(inputs: Reset_Password_Request_New_LinkInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`重新请求链接`)
};

const en_reset_password_request_new_link = /** @type {(inputs: Reset_Password_Request_New_LinkInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Request New Link`)
};

/**
* | output |
* | --- |
* | "Request New Link" |
*
* @param {Reset_Password_Request_New_LinkInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const reset_password_request_new_link = /** @type {((inputs?: Reset_Password_Request_New_LinkInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Reset_Password_Request_New_LinkInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_reset_password_request_new_link(inputs)
	return zh_reset_password_request_new_link(inputs)
});