// FloworaX speaks one language now: church language.
//
// A church's members are stored in the same Customer collection the old
// multi-vertical app used, and offerings are stored in the same Sale
// collection. Nothing about the data or routes changes here — this file is
// display text only. Because the product is church-only, there is no
// business-type lookup any more; every caller gets the church vocabulary.
const CHURCH_TERMINOLOGY = {
  customerPlural: 'Members',
  customerSingular: 'Member',
  bookingPlural: 'Services',
  bookingSingular: 'Service',
  transactionAction: 'Record Offering',
  transactionTitle: 'New Offering',
  transactionItem: 'Offering type',
  orgNameLabel: 'Church name',
  orgNamePlaceholder: 'e.g. Grace Assembly Ministries',
};

export function getTerminology() {
  return CHURCH_TERMINOLOGY;
}
