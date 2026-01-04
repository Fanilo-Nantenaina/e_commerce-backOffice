
import type { Request, Response, NextFunction } from "express";

interface ExtendedRequestBody {
    price?: string | number;
    stockQuantity?: string | number;
    existingImages?: string | string[];
    [key: string]: string | number | string[] | undefined;
}

interface ExtendedRequest extends Omit<Request, 'body'> {
    body: ExtendedRequestBody;
}

export const parseFormDataNumbers = (req: ExtendedRequest, res: Response, next: NextFunction) => {
    if (req.headers['content-type']?.includes('multipart/form-data')) {

        if (req.body.price && typeof req.body.price === 'string') {
            const price = parseFloat(req.body.price);
            if (!isNaN(price)) {
                req.body.price = price;
            }
        }

        if (req.body.stockQuantity && typeof req.body.stockQuantity === 'string') {
            const stockQuantity = parseInt(req.body.stockQuantity, 10);
            if (!isNaN(stockQuantity)) {
                req.body.stockQuantity = stockQuantity;
            }
        }

        if (req.body.existingImages !== undefined) {
            if (Array.isArray(req.body.existingImages)) {
                req.body.existingImages = req.body.existingImages.filter(
                    (img: string | undefined) => img && typeof img === 'string' && img.trim() !== ''
                );
            } else if (typeof req.body.existingImages === 'string' && req.body.existingImages.trim() !== '') {
                req.body.existingImages = [req.body.existingImages];
            } else {
                req.body.existingImages = [];
            }
        }

        Object.keys(req.body).forEach(key => {
            if (typeof req.body[key] === 'string' && req.body[key].trim() === '') {
                delete req.body[key];
            }
        });
    }

    next();
};

export const parseFormDataNumbersSimple = (req: Request, res: Response, next: NextFunction) => {
    if (req.headers['content-type']?.includes('multipart/form-data')) {
        const body = req.body as ExtendedRequestBody;

        if (body.price && typeof body.price === 'string') {
            const price = parseFloat(body.price);
            if (!isNaN(price)) {
                body.price = price;
            }
        }

        if (body.stockQuantity && typeof body.stockQuantity === 'string') {
            const stockQuantity = parseInt(body.stockQuantity, 10);
            if (!isNaN(stockQuantity)) {
                body.stockQuantity = stockQuantity;
            }
        }

        if (body.existingImages !== undefined) {
            if (Array.isArray(body.existingImages)) {
                body.existingImages = body.existingImages.filter(
                    (img: string | undefined) => img && typeof img === 'string' && img.trim() !== ''
                );
            } else if (typeof body.existingImages === 'string' && body.existingImages.trim() !== '') {
                body.existingImages = [body.existingImages];
            } else {
                body.existingImages = [];
            }
        }
    }

    next();
};

export const parseFormDataWithValidation = (req: Request, res: Response, next: NextFunction) => {
    if (req.headers['content-type']?.includes('multipart/form-data')) {
        const body = req.body as ExtendedRequestBody;

        try {
            if (body.price !== undefined) {
                if (typeof body.price === 'string') {
                    const price = parseFloat(body.price);
                    if (!isNaN(price) && price >= 0) {
                        body.price = price;
                    } else {
                        return res.status(400).json({
                            error: "Le prix doit Ãªtre un nombre positif valide"
                        });
                    }
                }
            }

            if (body.stockQuantity !== undefined) {
                if (typeof body.stockQuantity === 'string') {
                    const stockQuantity = parseInt(body.stockQuantity, 10);
                    if (!isNaN(stockQuantity) && stockQuantity >= 0) {
                        body.stockQuantity = stockQuantity;
                    } else {
                        return res.status(400).json({
                            error: "La quantitÃ© en stock doit Ãªtre un nombre entier positif"
                        });
                    }
                }
            }

            if (body.existingImages !== undefined) {
                if (Array.isArray(body.existingImages)) {
                    body.existingImages = body.existingImages
                        .filter((img: string | undefined) => img && typeof img === 'string' && img.trim() !== '')
                        .map((img: string) => img.trim());
                } else if (typeof body.existingImages === 'string') {
                    const trimmed = body.existingImages.trim();
                    body.existingImages = trimmed ? [trimmed] : [];
                } else {
                    body.existingImages = [];
                }
            }

        } catch (error) {
            console.error('Erreur lors du parsing des donnÃ©es du formulaire:', error);
            return res.status(400).json({
                error: "Erreur lors du traitement des donnÃ©es du formulaire"
            });
        }
    }

    next();
};

