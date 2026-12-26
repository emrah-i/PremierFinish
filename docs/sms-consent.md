# SMS consent and Twilio A2P 10DLC registration

Scope: the website opt-in form and the copy for registering the campaign. The form saves the choice in the customer's browser (local storage). There is no database, the website does not send texts, and it is not connected to BookingKoala.

Approval is decided by Twilio and the carriers. Nothing here guarantees it.

## Copy for the Twilio registration

| Field | Value |
|---|---|
| Brand type | Low Volume Standard |
| Legal business name | EGS Cleaning LLC, exactly as it appears on the IRS CP 575 or 147C letter |
| DBA | Premier Finish Cleaning |
| Website | https://premierfinishcleaning.com |
| Support email | support@premierfinishcleaning.com |
| Campaign use case | Low Volume Mixed |
| Public URL that shows the sign-up flow | https://premierfinishcleaning.com/sms-consent |
| Privacy Policy URL | https://premierfinishcleaning.com/privacy-policy |
| Terms URL | https://premierfinishcleaning.com/terms-and-conditions |
| Embedded links | No |
| Embedded phone numbers | Yes (sample 5 and the HELP reply) |
| Direct lending, age-gated content | No |

### Campaign description

> Messages are sent by EGS Cleaning LLC, doing business as Premier Finish Cleaning, to cleaning customers in Montgomery County, Maryland who opt in on our website. Messages include booking confirmations, appointment reminders, cancellation and rescheduling notices, service status updates, payment reminders for cleaning services, and customer support replies. No marketing messages are sent.

### Message flow

Paste this where the Console asks you to describe the steps users take to sign up. Enter the sign-up URL above in the separate public URLs field. The Console limit is 1,000 characters.

> Customers opt in at https://premierfinishcleaning.com/sms-consent, a public page that needs no login. They enter their name, email, and mobile number, then may check an optional box, unchecked by default, agreeing to receive SMS messages from Premier Finish Cleaning. Beside the box, the page shows the message types, "Message frequency varies," "Message and data rates may apply," STOP and HELP instructions, and links to the Privacy Policy and Terms and Conditions. They then select "Yes, Sign Me Up!" Consent is not a condition of purchase, and customers who leave the box unchecked are not signed up. After submission, the page confirms the customer's choice.

Once confirmation texts are working, add: "The customer then receives a confirmation text." Do not claim this earlier.

### Sample messages

1. Premier Finish Cleaning: Hi [First Name], your [Service] is confirmed for [Date] at [Time]. Reply STOP to opt out or HELP for help.
2. Premier Finish Cleaning: Reminder, your cleaning is scheduled for [Date], arriving between [Start Time] and [End Time]. Reply STOP to opt out.
3. Premier Finish Cleaning: Your cleaning on [Date] has been [canceled/rescheduled to New Date and Time]. Reply to this message with any questions. Reply STOP to opt out.
4. Premier Finish Cleaning: Your cleaner is on the way and should arrive around [Time]. Reply STOP to opt out.
5. Premier Finish Cleaning: A payment of [Amount] for your [Date] cleaning is due on [Due Date]. Questions? Call (301) 200-1859. Reply STOP to opt out.

Change any sample that does not match what you will really send.

### Automated replies

| Message | Keywords | Text |
|---|---|---|
| Opt-in confirmation | Web form (START and UNSTOP resubscribe) | Premier Finish Cleaning: You're signed up for appointment, service, payment, and support texts. Message frequency varies. Message and data rates may apply. Reply HELP for help or STOP to opt out. |
| Opt-out | STOP, UNSUBSCRIBE, END, QUIT, CANCEL, STOPALL, REVOKE, OPTOUT | Premier Finish Cleaning: You are unsubscribed and will receive no more messages. Reply START to resubscribe or call (301) 200-1859 for help. |
| Help | HELP, INFO | Premier Finish Cleaning: For help, email support@premierfinishcleaning.com or call (301) 200-1859. Message frequency varies. Message and data rates may apply. Reply STOP to opt out. |

Twilio answers STOP and HELP with its own default wording. To use the branded replies, turn on Advanced Opt-Out in the Messaging Service. Twilio says only its support team can turn that off again.

## How a customer opts in

1. The customer opens `/sms-consent`, from the footer link or a link you send. No account or purchase is needed.
2. They enter a first name, last name, email, and mobile number.
3. They can check the SMS box. It starts unchecked and covers texts only.
4. The page validates the entry and converts the number to E.164.
5. The choice is saved in that browser with its time, wording, and policy versions. Nothing is sent to the business.
6. The page confirms the choice. If the browser blocks saving, the page says so.

The estimate, contact, and first-clean offer forms also collect phone numbers. Those forms do **not** give permission to text.

## Updating the page

- When the consent wording changes, update `smsConsentVersion` in `src/shared/sms-consent.ts`. When a policy changes, update its version there. That version is also the "Last updated" date on the page.
- Once you have the Twilio number, add it to `smsPhone` in `src/content/site.json`. The consent page and Terms then show it. Twilio recommends naming the sending number.

## Compliance checklist

Done in the code:

- [x] All three pages are public, with no login (30921) and no redirect to another domain
- [x] The SMS box is unchecked and optional, and separate from the terms (30923, 30925, 30931)
- [x] Brand, message types, frequency, rates, STOP, and HELP appear beside the box (30544, 30545, 30547, 30568, 30569, 30570)
- [x] The submit button uses clear sign-up wording, as in Twilio's example form
- [x] Policy links are next to the opt-in (30549, 30550, 30564)
- [x] SMS consent is not bundled with email, calls, or marketing (30556, 30913)
- [x] The Privacy Policy says mobile data and consent are not shared for marketing (30932)
- [x] The Terms cover the program, frequency, rates, support, opt-out, and carrier liability (30557 to 30563)

Outstanding before you submit:

- [ ] Use an owner, officer, or employee as the registration contact, with a premierfinishcleaning.com email rather than Gmail (30971, 30972)
- [ ] Deploy the site and submit the live form once to check it
- [ ] Confirm the legal name and DBA match IRS records (30918)
- [ ] Confirm that you do not sell or share customer information with third parties for marketing. The Privacy Policy now says so
- [ ] Have a lawyer review both policies and the consent wording, as Twilio recommends

Outstanding before you text anyone:

- [ ] Campaign approved, and the number attached to it
- [ ] An opt-in confirmation text is sent right after sign-up. Twilio lists this as required for every recurring campaign, so a reviewer may ask about it (30540)
- [ ] STOP and HELP tested from a real phone
- [ ] The business keeps its own record of who opted in. Entries on this page stay in the customer's browser, so you cannot see them or use them as proof of consent. Update the Privacy Policy when this changes

## BookingKoala: verify before connecting

From BookingKoala's help center, not tested in your account:

- It sends texts through your own Twilio account.
- Its booking form has an SMS checkbox, and a store setting controls whether that box starts checked. **Set it to Unchecked.** The setting is under Settings > General > Store Options > Customer.
- The checkbox wording can be edited. Match it to the wording on `/sms-consent`.
- That checkbox is a second way to opt in. List it in the Twilio message flow before you use it, because Twilio wants every opt-in method described.

Ask BookingKoala support:

- Is there an API that can read or change a customer's SMS setting? Its Zapier listing shows only one action, "Create Lead."
- Does a STOP reply update the customer's setting in BookingKoala?
- Can the checkbox wording include links to the policies?
- Were imported customers opted in by default? If so, turn texts off until each one consents.

## Sources

Reviewed December 25, 2026.

- [A2P 10DLC Campaign Onboarding Guide](https://help.twilio.com/articles/11847054539547) (formerly Campaign Approval Requirements)
- [Campaign Registration Recommendations](https://help.twilio.com/articles/26149060902555)
- [Campaign Registration Rejected](https://help.twilio.com/articles/15778026827291)
- [Gather the Required Business Information](https://www.twilio.com/docs/messaging/compliance/a2p-10dlc/collect-business-info)
- [Error 30921](https://www.twilio.com/docs/api/errors/30921), [30909](https://www.twilio.com/docs/api/errors/30909), [30932](https://www.twilio.com/docs/api/errors/30932)
- [Advanced Opt-Out](https://www.twilio.com/docs/messaging/tutorials/advanced-opt-out)
- [BookingKoala: SMS opt-in on forms](https://help.bookingkoala.com/help/add-an-sms-opt-in-option-to-the-forms)
- [BookingKoala: Customer store options](https://help.bookingkoala.com/help/setting-up-your-store-options-customer-tab)
- [BookingKoala: Set up Twilio](https://help.bookingkoala.com/help/set-up-twilio)
