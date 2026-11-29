/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Profile_Toast_Security_SyncedInputs */

const zh_profile_toast_security_synced = /** @type {(inputs: Profile_Toast_Security_SyncedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`安全设置已同步`)
};

const en_profile_toast_security_synced = /** @type {(inputs: Profile_Toast_Security_SyncedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Security settings synchronized.`)
};

/**
* | output |
* | --- |
* | "Security settings synchronized." |
*
* @param {Profile_Toast_Security_SyncedInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const profile_toast_security_synced = /** @type {((inputs?: Profile_Toast_Security_SyncedInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Profile_Toast_Security_SyncedInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_profile_toast_security_synced(inputs)
	return zh_profile_toast_security_synced(inputs)
});