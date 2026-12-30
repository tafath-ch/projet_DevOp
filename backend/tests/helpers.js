/**
 * Shared request/response/mock utilities for backend unit and integration tests.
 */

function createMockRes() {
    const res = {
        statusCode: 200,
        body: undefined,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(payload) {
            this.body = payload;
            return this;
        }
    };
    return res;
}

function createMockReq(overrides = {}) {
    return {
        headers: {},
        body: {},
        params: {},
        user: undefined,
        ...overrides
    };
}

/**
 * Temporarily overrides properties on a target object and returns a restore callback.
 */
function stubProperties(target, stubs) {
    const originals = new Map();
    for (const [key, value] of Object.entries(stubs)) {
        originals.set(key, Object.getOwnPropertyDescriptor(target, key));
        target[key] = value;
    }
    return () => {
        for (const [key, descriptor] of originals.entries()) {
            if (descriptor) {
                Object.defineProperty(target, key, descriptor);
            } else {
                delete target[key];
            }
        }
    };
}

module.exports = {
    createMockRes,
    createMockReq,
    stubProperties
};
