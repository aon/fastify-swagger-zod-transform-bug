import Fastify from "fastify";
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from "fastify-type-provider-zod";
import swagger from "@fastify/swagger";
import z from "zod";

const app = Fastify({
  logger: true,
}).withTypeProvider<ZodTypeProvider>();

app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

await app.register(swagger, {
  openapi: {
    openapi: "3.1.0",
  },
  transform: jsonSchemaTransform,
});

app.post(
  "/",
  {
    schema: {
      body: z.object({
        string: z.string(),
        stringWithTransform: z.string().transform((v) => v),
      }),
      response: {
        200: z.object({
          string: z.string(),
          stringWithTransform: z.string().transform((v) => v),
        }),
      },
    },
  },
  async (request, reply) => {
    return reply.status(200).send({
      string: request.body.string,
      stringWithTransform: request.body.stringWithTransform,
    });
  }
);

await app.ready();
console.log(JSON.stringify(app.swagger(), null, 2));
await app.close();
