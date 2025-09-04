export default {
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
        refreshTokenTtl: '7d',
        publicKey: `-----BEGIN PUBLIC KEY-----
        MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA3T9vb7rUogG42bE/t3Vm
        sqE817BgMeeHUTMk8gFJtBKfcR5Lp1TZ3JKaJXPXiYhOrndVFpBMZmdkKrI4mN+g
        7CzcObO7wV+wCTCIYMQFlG8BRmI2GK450cZPWW7xCKTtQksyZGkPN0UsJBrUUUXa
        iB28CSfExIZGYP0F/PFomRlwGG67inJNJE8VSymGNrPUZmhHYrnMKoiyjs2n83K5
        bHU9RsQ7e6yZ6gHfu9bodkK7VLGXXTUWqhNKmFl06aVy7+SSIPDQIaQ2GNGIgqzs
        gdXa70A1qyFCKRpbU+jy2WZH9/fgGEdMa7q3r5Rs3+hiEbMMHJMRSkyYaVs6AuTa
        TQIDAQAB
        -----END PUBLIC KEY-----`,
        privateKey: `-----BEGIN PRIVATE KEY-----
        MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQDdP29vutSiAbjZ
        sT+3dWayoTzXsGAx54dRMyTyAUm0Ep9xHkunVNnckpolc9eJiE6ud1UWkExmZ2Qq
        sjiY36DsLNw5s7vBX7AJMIhgxAWUbwFGYjYYrjnRxk9ZbvEIpO1CSzJkaQ83RSwk
        GtRRRdqIHbwJJ8TEhkZg/QX88WiZGXAYbruKck0kTxVLKYY2s9RmaEdiucwqiLKO
        zafzcrlsdT1GxDt7rJnqAd+71uh2QrtUsZddNRaqE0qYWXTppXLv5JIg8NAhpDYY
        0YiCrOyB1drvQDWrIUIpGltT6PLZZkf39+AYR0xrurevlGzf6GIRswwckxFKTJhp
        WzoC5NpNAgMBAAECggEANngEEM8/wwTGg/2hsKJcHrUYXAeFnzOfekurmFLd2NHO
        5BPvzynSGv4Sqg7LbQYcTNJ/Jbdvv7RLkkFfMq+3l/1xWFlZ64EJvzFuGdiYgRMV
        DsVmCQx3mqAGb/+iopyr9qq5pMPCpbpHZDogtEOMyf78CIr8Y9+k2wLf4wZx2GLY
        J6EgXNld05GsRpF5JJSwKngMa2BbGGFctfDDD2Gc7aM2B8QILnpdA1sEe08LWOfj
        4bPevv5XFVretzYo9lDPFPvaYj8S38bK3GMVpYunNzMD/M3TIsNgJZtbTL0lVkzl
        gUbRNFSCzUfStmxWVxFrZXm96KYeHPMErUQGJtjSAQKBgQDwwo9iLnlaqIDiEXxU
        B+LgqVhFWVzdJGTZlWgHZqjnSGiT97egaJKIPlpLWZWdXgFL1T6HBBCn7Oc1rjrJ
        ZR4Muxdi0Mbqbcj6eY6rsUZ/tUukvJP9PZkQ9HvYQXpRfx1V1Rh434BnUdjqbkxM
        Pse1VRqo+DB5desbGacyvyFHTQKBgQDrQK+hXMUj0F/jzxzESjBWm9/Ea3Q7+S18
        LnCFAttpewk3NFAgg0Mj0YcabYMS6W3v1WMUPNnLddxDd0Vv9GyH3t5xHk2wwg3q
        qOq5E4sUp4DnKUZVeGaESJA/1/bqWRFD2LkLw6VoBRhDmah1HNv/JEP8kveVnXrw
        A7sM+IZfAQKBgQDM6Zslwk5RJeeEAcPitU+ZTSiu5Y8PPOGE+w+udOa+6rbvcT/d
        jANjaEZrqVSYuqC5zUZJneEbO5vR6XdpX+HCjh4qYW1bq5MJ9BnE8b4CBejazhHa
        0OmNL7iUZ65W3Ky4GAWbIwbjaRsI9FWF800Afe2R8KM5TW6MAzp2C4ykZQKBgFE9
        fWlUCCBeDT82ftCqbhb6rUO/d9xeKH8B6omEexDqFDykLCeOLNlpuiY+O02Enxp7
        rkOG4A+LHA2QWsJWvkQNivO1a07nNLccrjJLtXPkhHdPoaJSedSk2muxwOsc5wFv
        Djgp0C0j1UVDAxGubaqmc3P9rNJWF+Za43WPPZgBAoGAf6hixO189miT7f/bdkKR
        KIsGCjUPCfOd2WIoHgsnhWNvfUgW3fYSSbAp7XHRC9NxNRwhHcauzoYykoPMGsXx
        NadFt3D6QGDzveh0wym2uKjWql18YRclJdp3bpY+jtSTyBZ270OlQB/tpiv8s9Kv
        BJUGXrITS5dATTR26sSnr4Y=
        -----END PRIVATE KEY-----
`
    }
};