import { Injectable } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
@Injectable()
export class CloudinaryService {
    constructor() {
        cloudinary.config({
            cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
            api_key: process.env.CLOUDINARY_API_KEY,
            api_secret: process.env.CLOUDINARY_API_SECRET,
        });
    }



     // update image to cloudinary
    // async uploadImage(file: Express.Multer.File) {
    //     return new Promise((resolve, reject) => {
    //         const stream = cloudinary.uploader.upload_stream(
    //             { folder: 'uploads' },
    //             (error, result) => {
    //                 if (error) return reject(error);
    //                 resolve(result);
    //             },
    //         );
    //         const bufferStream = new Readable();
    //         bufferStream.push(file.buffer);
    //         bufferStream.push(null);
    //         bufferStream.pipe(stream);
    //     });
    // }

    // delete image from cloudinary
    async deleteImage(publicId: string) {
        return new Promise((resolve, reject) => {
            cloudinary.uploader.destroy(publicId, (error, result) => {
                if (error) return reject(error);
                resolve(result);
            });
        });
    }
}
