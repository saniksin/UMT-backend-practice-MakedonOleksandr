// Hand-authored OpenAPI 3 document served at /api-docs (Swagger UI) and
// /api-docs.json. Schemas are kept in sync with the Joi schemas and the Prisma
// model (same field names, types and required fields).

const Error = {
  type: "object",
  properties: { message: { type: "string", example: "Bouquet not found" } },
  required: ["message"],
};

const Bouquet = {
  type: "object",
  properties: {
    id: { type: "integer", example: 1 },
    title: { type: "string", example: "Peach Meadow" },
    description: { type: "string", example: "A soft arrangement of peach and blush roses." },
    price: { type: "integer", description: "Price in whole US dollars", example: 55 },
    photoURL: { type: "string", example: "https://res.cloudinary.com/ddoti9rca/image/upload/flora/1700000000-rose.jpg" },
    photoURL2x: { type: "string", nullable: true },
    alt: { type: "string", nullable: true },
    descriptionLong: { type: "string", nullable: true },
    favorite: { type: "boolean", example: false },
    createdAt: { type: "string", format: "date-time" },
    updatedAt: { type: "string", format: "date-time" },
  },
};

// Create: only client-supplied fields (no id/photoURL/createdAt/updatedAt).
const BouquetCreate = {
  type: "object",
  required: ["title", "description", "price", "photo"],
  properties: {
    title: { type: "string", example: "Midnight Rose" },
    description: { type: "string", example: "Deep red roses with eucalyptus." },
    price: { type: "integer", example: 60 },
    descriptionLong: { type: "string" },
    alt: { type: "string" },
    photoURL2x: { type: "string" },
    favorite: { type: "boolean" },
    photo: { type: "string", format: "binary", description: "Image file (jpeg/png/webp/gif)" },
  },
};

// Update: nothing required (PUT updates the fields you send; empty body → 400).
const BouquetUpdate = {
  type: "object",
  properties: {
    title: { type: "string" },
    description: { type: "string" },
    price: { type: "integer" },
    descriptionLong: { type: "string" },
    alt: { type: "string" },
    photoURL2x: { type: "string" },
    favorite: { type: "boolean" },
  },
};

const PaginationMeta = {
  type: "object",
  properties: {
    page: { type: "integer" },
    perPage: { type: "integer" },
    total: { type: "integer" },
    totalPages: { type: "integer" },
    hasNextPage: { type: "boolean" },
    hasPrevPage: { type: "boolean" },
  },
};

const Feedback = {
  type: "object",
  properties: {
    id: { type: "integer" },
    text: { type: "string" },
    author: { type: "string" },
    location: { type: "string" },
    createdAt: { type: "string", format: "date-time" },
  },
};

const FeedbackCreate = {
  type: "object",
  required: ["text", "author"],
  properties: {
    text: { type: "string", example: "Beautiful bouquet, fast delivery!" },
    author: { type: "string", example: "Sam P." },
    location: { type: "string", example: "Lviv" },
  },
};

const Order = {
  type: "object",
  properties: {
    id: { type: "integer" },
    name: { type: "string" },
    phone: { type: "string" },
    address: { type: "string", nullable: true },
    message: { type: "string" },
    quantity: { type: "integer" },
    bouquetId: { type: "integer", nullable: true },
    bouquet: { allOf: [{ $ref: "#/components/schemas/Bouquet" }], nullable: true },
    createdAt: { type: "string", format: "date-time" },
  },
};

const OrderCreate = {
  type: "object",
  required: ["name", "phone"],
  properties: {
    name: { type: "string", example: "Jane Doe" },
    phone: { type: "string", example: "+1 202 555 0142" },
    address: { type: "string", example: "5 Garden St" },
    message: { type: "string", example: "Deliver before noon" },
    quantity: { type: "integer", example: 1 },
    bouquetId: { type: "integer", nullable: true, example: 1 },
  },
};

const idParam = { name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1 } };

const errRef = { content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } };
const dataOf = (ref) => ({ type: "object", properties: { data: { $ref: ref } } });
const listOf = (ref) => ({ type: "object", properties: { data: { type: "array", items: { $ref: ref } } } });

export const openapiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Flora API",
    version: "1.0.0",
    description:
      "REST API for the Flora flower boutique. Resource **bouquets** (CRUD + favorite + photo upload to " +
      "Cloudinary), plus **feedbacks** and **orders**. Errors are returned as `{ message }`.",
  },
  servers: [{ url: "/api", description: "Same host" }],
  tags: [
    { name: "Bouquets" },
    { name: "Feedbacks" },
    { name: "Orders" },
  ],
  components: {
    schemas: {
      Error,
      Bouquet,
      BouquetCreate,
      BouquetUpdate,
      PaginationMeta,
      PaginatedBouquets: {
        type: "object",
        properties: { data: { type: "array", items: { $ref: "#/components/schemas/Bouquet" } }, meta: { $ref: "#/components/schemas/PaginationMeta" } },
      },
      Feedback,
      FeedbackCreate,
      Order,
      OrderCreate,
    },
  },
  paths: {
    "/bouquets": {
      get: {
        tags: ["Bouquets"],
        summary: "List bouquets (all, or paginated when page/perPage given)",
        parameters: [
          { name: "page", in: "query", schema: { type: "integer", minimum: 1 } },
          { name: "perPage", in: "query", schema: { type: "integer", minimum: 1, maximum: 100 } },
          { name: "search", in: "query", schema: { type: "string" } },
          { name: "favorite", in: "query", schema: { type: "boolean" } },
        ],
        responses: {
          200: { description: "List of bouquets.", content: { "application/json": { schema: { $ref: "#/components/schemas/PaginatedBouquets" } } } },
          400: { description: "Invalid query.", ...errRef },
        },
      },
      post: {
        tags: ["Bouquets"],
        summary: "Create a bouquet (image uploaded to Cloudinary)",
        requestBody: { required: true, content: { "multipart/form-data": { schema: { $ref: "#/components/schemas/BouquetCreate" } } } },
        responses: {
          201: { description: "Created.", content: { "application/json": { schema: dataOf("#/components/schemas/Bouquet") } } },
          400: { description: "Validation failed / image missing.", ...errRef },
        },
      },
    },
    "/bouquets/favorites": {
      get: {
        tags: ["Bouquets"],
        summary: "List favorite bouquets (homepage carousel)",
        responses: { 200: { description: "Favorites.", content: { "application/json": { schema: listOf("#/components/schemas/Bouquet") } } } },
      },
    },
    "/bouquets/{id}": {
      parameters: [idParam],
      get: {
        tags: ["Bouquets"],
        summary: "Get a bouquet by id",
        responses: {
          200: { description: "The bouquet.", content: { "application/json": { schema: dataOf("#/components/schemas/Bouquet") } } },
          404: { description: "Not found.", ...errRef },
        },
      },
      put: {
        tags: ["Bouquets"],
        summary: "Update a bouquet (empty body → 400)",
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/BouquetUpdate" } } } },
        responses: {
          200: { description: "Updated.", content: { "application/json": { schema: dataOf("#/components/schemas/Bouquet") } } },
          400: { description: "Empty / invalid body.", ...errRef },
          404: { description: "Not found.", ...errRef },
        },
      },
      delete: {
        tags: ["Bouquets"],
        summary: "Delete a bouquet (also removes its Cloudinary image)",
        responses: {
          200: { description: "Deleted.", content: { "application/json": { schema: { type: "object", properties: { message: { type: "string" }, data: { $ref: "#/components/schemas/Bouquet" } } } } } },
          404: { description: "Not found.", ...errRef },
        },
      },
    },
    "/bouquets/{id}/favorite": {
      parameters: [idParam],
      patch: {
        tags: ["Bouquets"],
        summary: "Toggle (or set) the favorite flag",
        requestBody: { content: { "application/json": { schema: { type: "object", properties: { favorite: { type: "boolean" } } } } } },
        responses: {
          200: { description: "Updated.", content: { "application/json": { schema: dataOf("#/components/schemas/Bouquet") } } },
          404: { description: "Not found.", ...errRef },
        },
      },
    },
    "/bouquets/{id}/photo": {
      parameters: [idParam],
      patch: {
        tags: ["Bouquets"],
        summary: "Replace the bouquet photo (Cloudinary)",
        requestBody: { required: true, content: { "multipart/form-data": { schema: { type: "object", required: ["photo"], properties: { photo: { type: "string", format: "binary" } } } } } },
        responses: {
          200: { description: "Updated.", content: { "application/json": { schema: dataOf("#/components/schemas/Bouquet") } } },
          400: { description: "Missing / invalid file.", ...errRef },
          404: { description: "Not found.", ...errRef },
        },
      },
    },
    "/feedbacks": {
      get: { tags: ["Feedbacks"], summary: "List all feedbacks", responses: { 200: { description: "Feedbacks.", content: { "application/json": { schema: listOf("#/components/schemas/Feedback") } } } } },
      post: {
        tags: ["Feedbacks"],
        summary: "Create a feedback",
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/FeedbackCreate" } } } },
        responses: { 201: { description: "Created.", content: { "application/json": { schema: dataOf("#/components/schemas/Feedback") } } }, 400: { description: "Validation failed.", ...errRef } },
      },
    },
    "/feedbacks/{id}": {
      parameters: [idParam],
      get: { tags: ["Feedbacks"], summary: "Get a feedback", responses: { 200: { description: "Feedback.", content: { "application/json": { schema: dataOf("#/components/schemas/Feedback") } } }, 404: { description: "Not found.", ...errRef } } },
      put: { tags: ["Feedbacks"], summary: "Update a feedback", requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/FeedbackCreate" } } } }, responses: { 200: { description: "Updated.", content: { "application/json": { schema: dataOf("#/components/schemas/Feedback") } } }, 400: { description: "Invalid.", ...errRef }, 404: { description: "Not found.", ...errRef } } },
      delete: { tags: ["Feedbacks"], summary: "Delete a feedback", responses: { 200: { description: "Deleted." }, 404: { description: "Not found.", ...errRef } } },
    },
    "/orders": {
      get: { tags: ["Orders"], summary: "List orders", parameters: [{ name: "page", in: "query", schema: { type: "integer" } }, { name: "perPage", in: "query", schema: { type: "integer" } }], responses: { 200: { description: "Orders.", content: { "application/json": { schema: { type: "object", properties: { data: { type: "array", items: { $ref: "#/components/schemas/Order" } }, meta: { $ref: "#/components/schemas/PaginationMeta" } } } } } } } },
      post: { tags: ["Orders"], summary: "Place an order", requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/OrderCreate" } } } }, responses: { 201: { description: "Created.", content: { "application/json": { schema: dataOf("#/components/schemas/Order") } } }, 400: { description: "Validation failed.", ...errRef } } },
    },
    "/orders/{id}": {
      parameters: [idParam],
      get: { tags: ["Orders"], summary: "Get an order", responses: { 200: { description: "Order.", content: { "application/json": { schema: dataOf("#/components/schemas/Order") } } }, 404: { description: "Not found.", ...errRef } } },
      put: { tags: ["Orders"], summary: "Update an order", requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/OrderCreate" } } } }, responses: { 200: { description: "Updated.", content: { "application/json": { schema: dataOf("#/components/schemas/Order") } } }, 400: { description: "Invalid.", ...errRef }, 404: { description: "Not found.", ...errRef } } },
      delete: { tags: ["Orders"], summary: "Delete an order", responses: { 200: { description: "Deleted." }, 404: { description: "Not found.", ...errRef } } },
    },
  },
};
