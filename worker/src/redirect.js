// Old address: the "benchline" Worker now only sends every request to the same path on the Assaycall address.
export const NEW_HOST = 'assaycall.ridgeline-labs.workers.dev';
export default {
  fetch(req) {
    const u = new URL(req.url);
    u.hostname = NEW_HOST;
    return Response.redirect(u.toString(), 301);
  },
};
