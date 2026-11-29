/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Editor_Status_SyncedInputs */

const zh_editor_status_synced = /** @type {(inputs: Editor_Status_SyncedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`已同步`)
};

const en_editor_status_synced = /** @type {(inputs: Editor_Status_SyncedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Synced`)
};

/**
* | output |
* | --- |
* | "Synced" |
*
* @param {Editor_Status_SyncedInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const editor_status_synced = /** @type {((inputs?: Editor_Status_SyncedInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Editor_Status_SyncedInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_editor_status_synced(inputs)
	return zh_editor_status_synced(inputs)
});