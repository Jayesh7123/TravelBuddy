// ============================================================
// TravelBuddy AI — Real Email OTP Dispatch Configuration (EmailJS)
// Delivers real 6-digit OTP codes directly to user inboxes
// ============================================================
// Quick Setup Guide (Free at https://www.emailjs.com):
//  1. Create a free account at https://www.emailjs.com (200 free emails/month)
//  2. Add an Email Service (e.g. Gmail or Outlook) -> Copy your Service ID (e.g. service_xxxx)
//  3. Create an Email Template:
//       - Subject: Your TravelBuddy AI Verification Code: {{otp_code}}
//       - Content: Hello {{user_name}}, your verification code is {{otp_code}}. Valid for 10 mins.
//       - Variables required: {{to_email}}, {{otp_code}}, {{user_name}}
//       - Copy your Template ID (e.g. template_xxxx)
//  4. Go to Account -> API Keys -> Copy your Public Key (e.g. user_xxxx or xxxxxxxxxxxxxxxx)
//  5. Paste these keys below OR save them directly in the in-app "Database & Email Settings" modal!
// ============================================================

export const EMAILJS_CONFIG = {
  serviceId:  import.meta.env.VITE_EMAILJS_SERVICE_ID  || '',
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID || '',
  publicKey:  import.meta.env.VITE_EMAILJS_PUBLIC_KEY  || '',
}

