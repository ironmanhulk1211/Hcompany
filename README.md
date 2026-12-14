<!-- coderabbit-ai-generated:v1 -->

# H Company

A call-first service website. Customers select a service, call the team, and enter their name to generate a UPI payment request after agreeing to book. Payment verification and booking confirmation happen manually.

## Configure services

In `src/services.js`, set the verified `phone`, numeric `bookingFee` in rupees, `upiId`, and `upiName` for each service. Use that service's own account details. Phone and payment options remain unavailable until their respective details are configured. The QR code and UPI link are generated from the selected service and customer name; payment apps may handle the note differently. Test each account and payment app before accepting payments.

## Run

```sh
npm ci
npm run dev
```

Run `npm test` for the payment checks and `npm run build` to build the site.
