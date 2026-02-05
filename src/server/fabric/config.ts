import * as fs from 'fs';
import * as path from 'path';

export async function loadConnectionConfig() {
  try {
    const candidates = [
      process.env.FABRIC_SAMPLES_PATH
        ? path.resolve(
            process.env.FABRIC_SAMPLES_PATH,
            'test-network',
            'organizations',
            'peerOrganizations',
            'org1.example.com',
            'connection-org1.json'
          )
        : null,
      path.resolve(
        process.cwd(),
        'fabric-samples',
        'test-network',
        'organizations',
        'peerOrganizations',
        'org1.example.com',
        'connection-org1.json'
      ),
      path.resolve(__dirname, 'connection.json')
    ].filter(Boolean) as string[];

    const ccpPath = candidates.find(candidate => fs.existsSync(candidate));
    if (!ccpPath) {
      throw new Error(`Connection profile not found. Tried: ${candidates.join(', ')}`);
    }

    const fileContent = fs.readFileSync(ccpPath, 'utf8');
    const ccp = JSON.parse(fileContent);
    return ccp;
  } catch (error) {
    throw new Error(`Failed to load network configuration: ${error}`);
  }
}
