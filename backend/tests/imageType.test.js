const { detecterTypeImage } = require('../utils/imageType');

describe('detecterTypeImage', () => {
    test('reconnaît un JPEG', () => {
        expect(detecterTypeImage(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]))).toBe('image/jpeg');
    });

    test('reconnaît un PNG', () => {
        const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
        expect(detecterTypeImage(png)).toBe('image/png');
    });

    test('refuse un PDF renommé en .jpg', () => {
        expect(detecterTypeImage(Buffer.from('%PDF-1.4 contenu'))).toBeNull();
    });

    test('refuse un fichier texte', () => {
        expect(detecterTypeImage(Buffer.from('ceci n’est pas une image'))).toBeNull();
    });

    test('refuse une valeur qui n’est pas un buffer', () => {
        expect(detecterTypeImage(null)).toBeNull();
        expect(detecterTypeImage('texte')).toBeNull();
    });
});