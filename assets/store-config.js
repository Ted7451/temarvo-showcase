/* TEMARVO WooCommerce bridge: the merchant admin provides the official HTTPS
   home URL with ?tvm_checkout=1 and the WooCommerce account URL. Leave the gate
   closed until the official bank account and end-to-end store tests are verified.
   The public showcase must never receive payments, receipts, or customer data. */
window.TEMARVO_STORE_CONFIG=Object.freeze({
  checkoutEnabled:false,
  checkoutUrl:"",
  accountUrl:"",
  paymentMethod:"bank-transfer"
});
