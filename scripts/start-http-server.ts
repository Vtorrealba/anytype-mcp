import express from "express";
import { AppKeyGenerator } from "../src/auth/get-key";
import { initProxyHttp, loadOpenApiSpec, ValidationError } from "../src/init-server";

async function generateAppKey(specPath?: string) {
  const openApiSpec = await loadOpenApiSpec(specPath);
  const baseUrl = openApiSpec.servers?.[0]?.url || "http://127.0.0.1:31009";
  const generator = new AppKeyGenerator(baseUrl);
  await generator.generateAppKey();
}

export async function main(args: string[] = process.argv.slice(2)) {
  const [command, specPath] = args;
  if (!command || command === "run") {
    const app = express();
    const port = parseInt(process.env.PORT || "3000", 10);
    const host = process.env.HOST || "127.0.0.1";

    // Add JSON body parsing middleware
    app.use(express.json());

    await initProxyHttp(app, specPath);

    app.listen(port, host, () => {
      console.error(`Anytype MCP Server running on http://${host}:${port}`);
    });
  } else if (command === "get-key") {
    await generateAppKey(specPath);
  } else {
    console.error(`Error: Unknown command "${command}"`);
    process.exit(1);
  }
}

main().catch((error) => {
  if (error instanceof ValidationError) {
    console.error("Invalid OpenAPI 3.1 specification:");
    error.errors.forEach((err) => console.error(err));
  } else {
    console.error("Error:", error.message);
  }
  process.exit(1);
});
