/**
 * letters: composes each letter from pre-written paragraph variants.
 * Pure functions, safe to run in the browser so the sender's details never leave the device.
 */
export type { Sender, Letter, LetterRecipient, DatacenterContext, LetterKind } from "./core/types";
export { composeLetter, letterAsText } from "./core/compose";
