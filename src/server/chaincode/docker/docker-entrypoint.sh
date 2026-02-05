#!/usr/bin/env bash
set -euo pipefail

: ${CORE_PEER_TLS_ENABLED:="false"}
: ${DEBUG:="false"}

if [ "${DEBUG,,}" = "true" ]; then
  NODE_OPTIONS='--inspect=0.0.0.0:9229' fabric-chaincode-node server \
    --chaincode-address="${CHAINCODE_SERVER_ADDRESS}" \
    --chaincode-id="${CHAINCODE_ID}"
elif [ "${CORE_PEER_TLS_ENABLED,,}" = "true" ]; then
  fabric-chaincode-node server \
    --chaincode-address="${CHAINCODE_SERVER_ADDRESS}" \
    --chaincode-id="${CHAINCODE_ID}" \
    --chaincode-tls-key-file=/hyperledger/privatekey.pem \
    --chaincode-tls-client-cacert-file=/hyperledger/rootcert.pem \
    --chaincode-tls-cert-file=/hyperledger/cert.pem
else
  fabric-chaincode-node server \
    --chaincode-address="${CHAINCODE_SERVER_ADDRESS}" \
    --chaincode-id="${CHAINCODE_ID}"
fi
