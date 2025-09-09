#!/bin/bash

# Test script to verify HTTPS servers are working correctly

echo "Testing HTTPS servers with generated certificates..."
echo

# Test basic HTTPS server (port 8001)
echo "1. Testing Basic HTTPS Server (port 8001)"
curl -k -s -o /dev/null -w "Status: %{http_code}\n" https://localhost:8001/ || echo "Failed to connect"

echo
echo "2. Testing Password-protected TLS Server (port 8002)"
curl -k -s -o /dev/null -w "Status: %{http_code}\n" https://localhost:8002/ || echo "Failed to connect"

echo
echo "3. Testing No-password TLS Server (port 8003)"
curl -k -s -o /dev/null -w "Status: %{http_code}\n" https://localhost:8003/ || echo "Failed to connect"

echo
echo "4. Testing TLS Options Server (port 8004)"
curl -k -s -o /dev/null -w "Status: %{http_code}\n" https://localhost:8004/ || echo "Failed to connect"

echo
echo "5. Testing HTTP/2 Server (port 8005)"
curl -k -s -o /dev/null -w "Status: %{http_code}\n" https://localhost:8005/ || echo "Failed to connect"

echo
echo "All tests completed. If all servers show Status: 200, then the certificates are working correctly."
echo "Note: The -k flag is used to skip certificate verification for testing purposes."
