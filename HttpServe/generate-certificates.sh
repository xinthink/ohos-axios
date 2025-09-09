#!/bin/bash

# Certificate generation script for local HTTPS testing
# This script generates self-signed certificates for different server configurations

set -e

echo "Generating certificates for local HTTPS testing..."

# Create directories if they don't exist
mkdir -p cert cert_password cert_no_password cert_tlsOptions cert_http2

# Generate CA key and certificate (used by all servers)
echo "Generating CA key and certificate..."
openssl genrsa -out ca.key 2048
openssl req -new -x509 -days 3650 -key ca.key -out ca.crt -subj "/CN=Test CA"

# Function to generate server certificates
generate_server_cert() {
    local dir=$1
    local name=$2
    local password=$3
    
    echo "Generating certificates for $name..."
    
    if [ -n "$password" ]; then
        # Generate encrypted key
        openssl genrsa -aes128 -passout pass:$password -out $dir/server.key 2048
        # Generate certificate signing request
        openssl req -new -key $dir/server.key -passin pass:$password -out $dir/server.csr -subj "/CN=localhost"
        # Sign with CA
        openssl x509 -req -days 3650 -in $dir/server.csr -CA ca.crt -CAkey ca.key -CAcreateserial -out $dir/server.crt -passin pass:$password
    else
        # Generate unencrypted key
        openssl genrsa -out $dir/server.key 2048
        # Generate certificate signing request
        openssl req -new -key $dir/server.key -out $dir/server.csr -subj "/CN=localhost"
        # Sign with CA
        openssl x509 -req -days 3650 -in $dir/server.csr -CA ca.crt -CAkey ca.key -CAcreateserial -out $dir/server.crt
    fi
    
    # Copy CA certificate to directory
    cp ca.crt $dir/
    
    # Clean up CSR
    rm -f $dir/server.csr
    
    echo "Certificates for $name generated successfully!"
}

# Generate certificates for each server type
generate_server_cert "cert" "Basic HTTPS Server"
generate_server_cert "cert_password" "Password-protected TLS Server" "123456"
generate_server_cert "cert_no_password" "No-password TLS Server"
generate_server_cert "cert_tlsOptions" "TLS Options Server"
generate_server_cert "cert_http2" "HTTP/2 Server"

# Clean up CA files (they're copied to each directory)
rm -f ca.key ca.crt ca.srl

echo "All certificates generated successfully!"
echo ""
echo "Certificate directories created:"
echo "  - cert/              Basic HTTPS Server (port 4001)"
echo "  - cert_password/     Password-protected TLS Server (port 4002)"
echo "  - cert_no_password/  No-password TLS Server (port 4003)"
echo "  - cert_tlsOptions/   TLS Options Server (port 4004)"
echo "  - cert_http2/        HTTP/2 Server (port 4005)"
echo ""
echo "To use these certificates:"
echo "1. Make sure the server files are in the correct directories"
echo "2. Run 'npm start' to start all servers"
echo "3. Access the servers at their respective ports (4000-4005)"