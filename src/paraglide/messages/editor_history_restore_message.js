/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Editor_History_Restore_MessageInputs */

const zh_editor_history_restore_message = /** @type {(inputs: Editor_History_Restore_MessageInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`正在编辑的内容会先另存一份，再换成这个版本。已发布的正文不会变，分类和标签会随恢复更新。`)
};

const en_editor_history_restore_message = /** @type {(inputs: Editor_History_Restore_MessageInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Your current edits will be saved first, then replaced with this version. Published content stays unchanged; category and tag assignments follow the restored version.`)
};

/**
* | output |
* | --- |
* | "Your current edits will be saved first, then replaced with this version. Published content stays unchanged; category and tag assignments follow the restored ..." |
*
* @param {Editor_History_Restore_MessageInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const editor_history_restore_message = /** @type {((inputs?: Editor_History_Restore_MessageInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Editor_History_Restore_MessageInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_editor_history_restore_message(inputs)
	return zh_editor_history_restore_message(inputs)
});