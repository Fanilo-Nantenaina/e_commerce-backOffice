export default {
    server: {
        port: 3000,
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
        MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAsCHXNmwP6a0GdViuLH5U
        qfmks68SscOu1fHg6iJAITzNslC9v12ZDspMwQwQRPPx0z3+nMs1DrJSMsqBN/TZ
        lSItpLMiJRjlhiCqUlHADAxYtnRwA9wjFWV8NSPMetNcDGNsFP/ZREEA4SgVEV+9
        WNzSJGZqCd/sWWhQC1RCq5RBS9Ls/Yi5+bSiiCYPvoUqdDHpAL+HIhVW3TdV69ja
        mUGmdu/fA/WFH/wvV7UEh/xR+DBWBvDfEaM2yk64r/mulRkgez2eUM2ptZQNZZ43
        aE+2e/RgpBk+DLWlimYk57OI7CxGkRrUdJXWjRfJsjQhBMechV0l5Gv0VNOrGtMT
        +wIDAQAB
        -----END PUBLIC KEY-----`,
        privateKey: `-----BEGIN PRIVATE KEY-----
        MIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQCwIdc2bA/prQZ1
        WK4sflSp+aSzrxKxw67V8eDqIkAhPM2yUL2/XZkOykzBDBBE8/HTPf6cyzUOslIy
        yoE39NmVIi2ksyIlGOWGIKpSUcAMDFi2dHAD3CMVZXw1I8x601wMY2wU/9lEQQDh
        KBURX71Y3NIkZmoJ3+xZaFALVEKrlEFL0uz9iLn5tKKIJg++hSp0MekAv4ciFVbd
        N1Xr2NqZQaZ2798D9YUf/C9XtQSH/FH4MFYG8N8RozbKTriv+a6VGSB7PZ5Qzam1
        lA1lnjdoT7Z79GCkGT4MtaWKZiTns4jsLEaRGtR0ldaNF8myNCEEx5yFXSXka/RU
        06sa0xP7AgMBAAECggEABUd5DY7e9JBqFs7/UXgWjjhcVm0TRglpI80p16Vf1LSK
        LyO6ZuelnyAzKBTLfArvyaFxuz4Kq2kZi5+EO1V3HBWNLALugrwkol43nLC0l+fa
        1NqCl6sGe4KyNAmMUct6ASkNuUdoj2IqEOru+WQBkeNJ19YgrDEZAskHSn+jtpl1
        67sCwqAvnRblfYbYhBc7yPM0K3z3pUsEB6mmb4B671nFNdn6odyqaI8DyFP2LcIK
        At2Je6ZDXXQgIqksXBsJ9t1pWf3Qcp6B7RqtcxksU7oNuObfIM49Kx+iWByvBf9n
        DLeTmsY2KkK5HI+NSxkD+o0C7dXm28uFrxRwe6iGyQKBgQDaBtqSoVavhxnAVIWS
        YDBiaaAVlDAB2nnzsPGykqBzMF+1UOeFrjXoPatDy2BgvsPZSxAxLzHVcuoGkgLa
        bvnhamljaYFIzBZNYLsQM1XABpQ8DagadkXI9VjQ+yR73FcSizCJexP4Kpd8dt4Q
        0eqeEScRWXB2hC6Mt9L/zo0jRQKBgQDOzwkk7mH4CTyVbdaGdLxy302xtdQNvRK4
        4Zg1ExLQTJjjKpG8AtLSdiKnbk1zCbPf/gdhYC9rI61LqMTvxJMaHSuxKEKY+Eaw
        hykyT5yZq4h2huUvERtbMkdPLykZKiYnj4OrDjs3G1ojcauDnoUlhbjDy642eYQ9
        F7Va9k0uPwKBgCgUunnaTyVVoNZKs4OFS1/MKzHMXEb68xBppwU9D2IdsnqStP1O
        WXqoW6PK75zZdQetVPy1wGONDJjInt2pKSbXeShdbPcFDdSLw9fmmA0FKJshp5W1
        yH55HCrPAJYEm708+V9M0Q7+RXsMHybYcFk+rf/ygUpIYoZcBN4iCrBBAoGBAKfW
        SEKLoECPJnbTLE30gVfst/4oZc88iew3UbKJJzSbZVy/GITv+a7KJzegggSBdFSt
        scmqKPGXg7WqYyF/dC62S9Y7qUjB/YSYPKvTBnGET3x535fCF2R8unid+omstkhW
        5XG2XAJOFWo8fwiTZtVb3+Yu79TP6601B36p81s7AoGBAIta+xqeX7AebSFfu0aJ
        QRuoS8FSCgEzJyIG3bAKM2VJI5W9eEClNf/5Fzo5UVM4E7PPM92c1MUj7XBZon5E
        6vyJkvLr1HGchzFaYan9WaYioxL+PLcIdJ2wxYQ6FR5JzeqLJf/48ao8hJBqvhyg
        IWqKPDIaE8rFhhwVMUcRmbn2
        -----END PRIVATE KEY-----`
    }
};