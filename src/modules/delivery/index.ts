/**
 * delivery: how each letter leaves. Email opens the sender's own mail app pre-filled;
 * everything else is printed, stamped and mailed (plus the office's web form when there is one).
 */
export { channelFor, mailtoHref, type Channel, type Deliverable } from "./core/channel";
export {
  STAMP_PRICES,
  PRINT_PRIORITY,
  stampFor,
  estimatePostage,
  formatDollars,
  groupByPriority,
  type StampKind,
  type PostageEstimate,
  type Mailable,
} from "./core/postage";
