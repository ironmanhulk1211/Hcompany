<!-- coderabbit-ai-generated:v1 -->

# H Company

A call-first service website. Customers select a service, call the team, and enter their name to generate a UPI payment request after agreeing to book. Payment verification and booking confirmation happen manually.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:6a9b896f0a7ef5b475091a6998969e1f00a9f62ebbbf8a74999c40ac5d855705 -->

## Configure services

Edit `src/services.js` and fill in the fields for each service with its verified details:

```js
phone: '+91 98765 43210', // example phone number
bookingFee: 500,          // amount in rupees, without quotes
upiId: 'yourname@bank',
upiName: 'Account Name',
qrImage: '/qr/fabrication.png', // optional; leave '' to generate a QR
```

Replace the examples with the actual details. For a manual QR, create `public/qr/`, put the image there (for example `public/qr/fabrication.png`), and set `qrImage` to `/qr/fabrication.png`. Use a different file and path for each service if needed. Save the changes and redeploy the site. There is no image upload screen.

If `qrImage` is empty, the site generates a QR using the service, fee and customer name. If supplied, the image is displayed instead; unlike the generated QR, it cannot automatically include the customer name or booking fee. Check that the image pays the same UPI account and the correct amount, and test it in a UPI app. The Pay with UPI link is always generated from the configured account and fee. If the image cannot load, the generated QR is shown. Payment apps may handle the note differently. Phone and payment options remain unavailable until their respective details are configured. Test each account and payment app before accepting payments.

<!-- /coderabbit-ai-generated:v1 -->

## Run

```sh
npm ci
npm run dev
```

Run `npm test` for the payment checks and `npm run build` to build the site.
