import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { fromCognitoIdentityPool } from "@aws-sdk/credential-provider-cognito-identity";
import { v4 as uuidv4 } from "uuid";

const BUCKET = "sitka-engineering-sim";
const IDENTITY_POOL_ID = "us-west-2:9359ed2a-5b00-4b02-8923-1c8933f9e4e5";
const REGION = "us-west-2";

const credentials = fromCognitoIdentityPool({
  clientConfig: { region: REGION },
  identityPoolId: IDENTITY_POOL_ID,
});

const s3Client = new S3Client({
  region: REGION,
  credentials,
});

interface UploadArgs {
  content: Blob;
}

async function upload({ content }: UploadArgs): Promise<void> {
  const command = new PutObjectCommand({
    Body: new Uint8Array(await content.arrayBuffer()),
    Bucket: BUCKET,
    Key: `frontend-files/${uuidv4()}`,
  });

  await s3Client.send(command);
}

export default upload;
