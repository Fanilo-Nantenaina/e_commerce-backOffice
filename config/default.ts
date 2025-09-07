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
    }
};

export default config;