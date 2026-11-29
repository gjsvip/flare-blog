/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Email_Auth_Link_FallbackInputs */

const zh_email_auth_link_fallback = /** @type {(inputs: Email_Auth_Link_FallbackInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`如果按钮无法点击，请复制并粘贴以下链接到浏览器：`)
};

const en_email_auth_link_fallback = /** @type {(inputs: Email_Auth_Link_FallbackInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`If the button does not work, copy and paste this link into your browser:`)
};

/**
* | output |
* | --- |
* | "If the button does not work, copy and paste this link into your browser:" |
*
* @param {Email_Auth_Link_FallbackInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const email_auth_link_fallback = /** @type {((inputs?: Email_Auth_Link_FallbackInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Auth_Link_FallbackInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_email_auth_link_fallback(inputs)
	return zh_email_auth_link_fallback(inputs)
});