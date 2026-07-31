./privkey.pem
./pubkey.pem

To generate:

1. `openssl ecparam -name prime256v1 -genkey -noout -out privkey.pem` (Generates the private key)
2. `openssl pkey -in privkey.pem -pubout -out pubkey.pem` (Extracts the public key from the private key)
