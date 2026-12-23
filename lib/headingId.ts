// Shared by the post renderer and the "jump to" buttons, so both agree on each heading's anchor
export const headingId = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
