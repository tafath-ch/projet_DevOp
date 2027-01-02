// Le type annoncé par le navigateur peut être falsifié : on lit les premiers octets
const SIGNATURES = [
    { type: 'image/jpeg', octets: [0xff, 0xd8, 0xff] },
    { type: 'image/png', octets: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] }
];

function detecterTypeImage(buffer) {
    if (!Buffer.isBuffer(buffer)) return null;
    const trouvee = SIGNATURES.find(
        ({ octets }) => buffer.length >= octets.length && octets.every((o, i) => buffer[i] === o)
    );
    return trouvee ? trouvee.type : null;
}

module.exports = { detecterTypeImage };