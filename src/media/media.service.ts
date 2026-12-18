import { BadRequestException, Injectable } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';

@Injectable()
export class MediaService {


   // ==========================================
    // GET IMAGES
    // ==========================================

    async getImages(nextCursor?: string, folder?: string) {
        const result = await cloudinary.api.resources({
            type: 'upload',
            resource_type: 'image',
            max_results: 30,
            next_cursor: nextCursor,
            prefix: folder || undefined,
        });

        return {
            images: result.resources.map((image) => ({
                publicId: image.public_id,
                url: image.secure_url,
                width: image.width,
                height: image.height,
                format: image.format,
                bytes: image.bytes,
                createdAt: image.created_at,
                folder: image.folder,
            })),
            nextCursor: result.next_cursor ?? null,
        };
    }

    // ==========================================
    // GET FOLDERS
    // ==========================================

    async getFolders() {
        const result = await cloudinary.api.root_folders();

        return {
            folders: result.folders.map((folder) => ({
                name: folder.name,
                path: folder.path,
            })),
        };
    }

    // ==========================================
    // DELETE IMAGE
    // ==========================================

    async deleteImage(publicId: string) {
        if (!publicId) {
            throw new BadRequestException('Public ID is required');
        }

        const result = await cloudinary.uploader.destroy(publicId, {
            resource_type: 'image',
            type: 'upload',
        });

        if (result.result !== 'ok') {
            throw new BadRequestException('Image not found');
        }

        return {
            message: 'Image deleted successfully',
            publicId,
        };
    }


}
