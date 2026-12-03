import { issueFormToken, verifyFormToken, validateEnquiry, validateAttachments, enquiryReference, enquiryMessage, submitOnce } from '../../../lib/enquiry.mjs';
import { assertSameOrigin, errorResponse, json, limitedBody, PublicError, rateLimit } from '../../../lib/http.mjs';
import { createEmailSender } from '../../../lib/mail.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const sendEmail = createEmailSender();

export async function GET(request) {
  try { rateLimit(request, 'form-token', 20, 60000); return json({ token: issueFormToken() }); }
  catch (error) { return errorResponse(error); }
}

export async function POST(request) {
  try {
    assertSameOrigin(request);
    rateLimit(request, 'enquiries', 5, 60000);
    const type = request.headers.get('content-type') || '';
    if (!type.startsWith('multipart/form-data;')) throw new PublicError('Please use the enquiry form.');
    const body = await limitedBody(request, 11 * 1024 * 1024);
    let form;
    try { form = await new Response(body, { headers: { 'Content-Type': type } }).formData(); }
    catch { throw new PublicError('The form could not be read. Please try again.'); }
    const tokenId = verifyFormToken(form.get('token'));
    const enquiry = validateEnquiry(form);
    const attachments = await validateAttachments(form.getAll('photos'));
    const result = await submitOnce(tokenId, async () => {
      const reference = enquiryReference();
      await sendEmail(enquiryMessage(enquiry, reference, attachments));
      return { reference, message: 'Your enquiry has been sent to the workshop. The team will contact you to discuss the next step.' };
    });
    return json(result);
  } catch (error) { return errorResponse(error); }
}
