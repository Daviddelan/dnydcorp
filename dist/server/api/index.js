import { Router } from 'express';
import { Wallets, Gateway } from 'fabric-network';
import * as path from 'path';
import * as fs from 'fs';
import { loadConnectionConfig } from '../fabric/config.js';
const app = Router();
// Fabric setup variables
let contract = null;
function resolveWalletPath() {
    const candidates = [
        process.env.WALLET_PATH,
        path.join(process.cwd(), 'wallet'),
        path.join(process.cwd(), 'src', 'server', 'blockchain-server', 'wallet')
    ].filter(Boolean);
    const walletPath = candidates.find(candidate => fs.existsSync(candidate));
    if (!walletPath) {
        throw new Error(`Wallet not found. Tried: ${candidates.join(', ')}`);
    }
    return walletPath;
}
/**
 * Initializes the connection to the Hyperledger Fabric network.
 * It uses the 'admin' identity from the local wallet.
 */
async function initializeFabric() {
    try {
        const ccp = await loadConnectionConfig();
        const walletPath = resolveWalletPath();
        const wallet = await Wallets.newFileSystemWallet(walletPath);
        const gateway = new Gateway();
        await gateway.connect(ccp, {
            wallet,
            identity: 'admin',
            discovery: { enabled: true, asLocalhost: true },
        });
        const network = await gateway.getNetwork('mychannel');
        contract = network.getContract('documentverification'); // Ensure this matches your deployed chaincode name
        console.log('✅ Connected to Fabric network');
    }
    catch (error) {
        console.error('❌ Error connecting to Fabric network:', error);
    }
}
// Start the Fabric connection process
initializeFabric();
// --- API Routes ---
/**
 * Health check endpoint to verify the server is running.
 */
app.get('/api/health', (req, res) => {
    res.json({ status: 'Server is running' });
});
/**
 * POST /api/verify-document
 * Records a new document verification on the blockchain.
 * Calls the 'verifyDocument' function in the smart contract.
 */
app.post('/api/verify-document', async (req, res) => {
    try {
        if (!contract) {
            throw new Error('Fabric network connection not initialized');
        }
        const { docId, docHash, verifiedBy, timestamp, comments } = req.body;
        // Submit the transaction to the ledger
        const result = await contract.submitTransaction('verifyDocument', docId, docHash, verifiedBy, timestamp.toString(), comments || '');
        const verification = JSON.parse(result.toString());
        res.json({
            ...verification,
            transactionId: verification.txId || 'RECORDED_ON_CHAIN',
        });
    }
    catch (error) {
        console.error('Error verifying document:', error);
        res.status(500).json({ error: 'Failed to verify document' });
    }
});
/**
 * GET /api/document-status/:docId
 * Retrieves the verification status for a specific document from the blockchain.
 * Calls the 'getDocumentStatus' function in the smart contract.
 */
app.get('/api/document-status/:docId', async (req, res) => {
    try {
        if (!contract) {
            throw new Error('Fabric network connection not initialized');
        }
        const { docId } = req.params;
        // Evaluate the transaction (read-only)
        const result = await contract.evaluateTransaction('getDocumentStatus', docId);
        const verification = JSON.parse(result.toString());
        res.json(verification);
    }
    catch (error) {
        console.error(`Error fetching status for document ${req.params.docId}:`, error);
        res.status(404).json({ error: 'Document verification record not found' });
    }
});
export default app;
