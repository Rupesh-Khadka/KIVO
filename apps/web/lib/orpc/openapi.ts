import "server-only";
import { OpenAPIGenerator } from "@orpc/openapi";
import { ZodToJsonSchemaConverter } from "@orpc/zod";
import { contract } from "@kivo/shared/contract";
import { errorStatuses } from "./error-statuses";

const generator = new OpenAPIGenerator({
  converters: [new ZodToJsonSchemaConverter()],
});

let spec: Promise<unknown> | undefined;

/** Generated OpenAPI document for the `/api` surface (memoized). */
export function getOpenAPISpec() {
  spec ??= generator.generate(contract, {
    base: {
      info: { title: "KIVO API", version: "0.1.0" },
      servers: [{ url: "/api" }],
    },
    errorStatuses,
  });
  return spec;
}
