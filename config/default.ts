const config = {
    devStatus: {
        NODE_ENV: 'development'
    },
    frontend: {
        origin: 'http://localhost:3000'
    },
    server: {
        port: 8000,
        saltWorkFactor: 10
    },
    database: {
        DB_TYPE: "mongodb",
        DB_HOST: 'localhost',
        DB_PORT: 27017,
        DB_USER: 'user',
        DB_PASSWORD: 'password',
        DB_NAME: 'rest_api_tsc',
    },
    JWT: {
        accessTokenTtl: '15m',
        refreshTokenTtl: '7d'
    },
    GOOGLE_CREDENTIALS: {
        CLIENT_ID: '918576881111-ddhfvbld2lvfkv547m8t6l5sefuo1pfb.apps.googleusercontent.com',
        CLIENT_SECRET: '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',
        REDIRECT_URI_LOGIN: 'http://localhost:8000/api/sessions/oauth/google'
    }
};

export default config;