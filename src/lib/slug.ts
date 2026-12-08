export function generateSlug(name: string): string {
    return name
        .trim()
        .toLowerCase()
        // Remove special characters but preserve Arabic and English
        .replace(/[^\u0600-\u06FFa-z0-9\s-]/g, '')
        // Replace spaces with hyphens
        .replace(/\s+/g, '-')
        // Remove consecutive hyphens
        .replace(/-+/g, '-')
        // Remove hyphens from beginning and end
        .replace(/^-|-$/g, '');
}