
export class InvalidCredentialsError extends Error {
    public code: string;

    constructor(code: string, message: string) {
        super(message);
        this.name = 'InvalidCredentialsError';
        this.code = code;
    }
}

export class GoogleAccountError extends Error {
    public code: string;

    constructor(code: string, message: string) {
        super(message);
        this.name = 'GoogleAccountError';
        this.code = code;
    }
}

