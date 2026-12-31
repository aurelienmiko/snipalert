/**
 * Contact details of the publisher. They are read when a page is served, so the
 * owner can keep them on the server and out of the repository.
 */
export function readLegalContact() {
    const read = (name: string) => process.env[name]?.trim() || null;
    return {
        email: read("LEGAL_EMAIL"),
        phone: read("LEGAL_PHONE"),
        vatNumber: read("LEGAL_VAT_NUMBER"),
        mediator: read("LEGAL_MEDIATOR"),
    };
}
