import { execSync } from 'child_process';
import path from 'path';
import { config } from 'dotenv';

// Load environment variables
config();

const FABRIC_SAMPLES_PATH = process.env.FABRIC_SAMPLES_PATH;
const CHAINCODE_PATH = process.env.CHAINCODE_PATH;

if (!FABRIC_SAMPLES_PATH || !CHAINCODE_PATH) {
  console.error('Required environment variables are missing. Please run setup first.');
  process.exit(1);
}

try {
  // Navigate to test-network directory
  process.chdir(path.join(FABRIC_SAMPLES_PATH, 'test-network'));

  const envConfig = { 
    ...process.env, 
    DOCKER_API_VERSION: '1.44' 
  };

  console.log('Starting Fabric network...');
  execSync('./network.sh up createChannel -c mychannel -ca', { 
    stdio: 'inherit', 
    env: envConfig 
  });

  console.log('Deploying chaincode (CCaaS)...');
  execSync(`./network.sh deployCCAAS -ccn documentverification -ccp ${CHAINCODE_PATH} -ccaasdocker true`, { 
    stdio: 'inherit', 
    env: envConfig 
  });

  console.log('✅ Fabric network is up and running with chaincode deployed!');
} catch (error) {
  console.error('Error starting Fabric network:', error);
  process.exit(1);
}
